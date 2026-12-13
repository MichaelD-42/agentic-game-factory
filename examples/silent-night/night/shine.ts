import Phaser from "phaser";
import { auraReach } from "./glitter";
import { FLIGHT } from "./snowball";
import { CHIMES } from "./bells";
import type { Night } from "./night";

const OUTER = 18; // sparkles on the aura's edge, where it calms
const GLINTS = OUTER + 10; // and an inner ring, so the aura reads as a cloud of glitter, not a few specks
const ORBIT = 1.5; // rad per second the outer ring turns
const SWIRL = -2.4; // rad per second the inner ring turns, the other way
const INNER = 0.55; // share of the reach the inner ring circles at
const TWINKLE = 8; // swaps a second between a big and a small glint
const MIDDLE = 8; // px above the feet: the Wichtel's middle, where the aura circles and the cane flies
const SPIN = 900; // degrees the cane turns per second
const LOB = 28; // px a snowball rises at the top of its arc
const TRAIL = 60; // dots a second the flying cane leaves behind
const SNOW = 24; // flakes the snowball bursts into
const BURST_FOR = 0.3; // s the hug's burst ring shows, fading
const POPS = 16; // flakes a toy soldier pops into
const TOTTER = 0.1; // s per step of a walking toy soldier
const CHIME_FOR = 0.4; // s the bells' ring shows, growing out to its reach and fading

/** Draws the glitter aura, the candy cane, the snowball hug, the jingle bells, the icicle and the wind-up toy: images made once, moved every frame. */
export class Shine {
  private readonly glints: Phaser.GameObjects.Image[] = [];
  private readonly cane: Phaser.GameObjects.Image;
  private readonly snowball: Phaser.GameObjects.Image;
  private readonly burst: Phaser.GameObjects.Image;
  private readonly chime: Phaser.GameObjects.Image;
  private readonly icicle: Phaser.GameObjects.Image;
  private readonly toy: Phaser.GameObjects.Image;
  private readonly landing: Phaser.GameObjects.Image; // the flying snowball's shadow on the snow
  private readonly trail: Phaser.GameObjects.Particles.ParticleEmitter;
  private readonly snow: Phaser.GameObjects.Particles.ParticleEmitter;
  private dot = 0; // the trail's last dot, counted from the scene's start
  private popAt = Infinity; // s since the toy last popped, last frame
  private burstAt = Infinity; // s since the last burst, last frame: it falls as a new one lands

  constructor(scene: Phaser.Scene) {
    for (let i = 0; i < GLINTS; i++) this.glints.push(scene.add.image(0, 0, "sparkle").setVisible(false));
    this.cane = scene.add.image(0, 0, "cane").setVisible(false);
    this.snowball = scene.add.image(0, 0, "snowball").setVisible(false);
    this.burst = scene.add.image(0, 0, "burst").setVisible(false);
    this.chime = scene.add.image(0, 0, CHIMES[0]).setVisible(false);
    this.icicle = scene.add.image(0, 0, "icicle").setVisible(false);
    this.toy = scene.add.image(0, 0, "toy").setOrigin(0.5, 1).setVisible(false);
    this.landing = scene.add
      .image(0, 0, "shadow")
      .setAlpha(0.6)
      .setDepth(-1e5 + 1)
      .setVisible(false);
    this.trail = scene.add
      .particles(0, 0, "puff", {
        emitting: false,
        maxAliveParticles: 60,
        lifespan: 450,
        scale: 3,
        tint: { onEmit: () => (this.dot % 4 < 2 ? 0xc8423b : 0xeef4f8) }, // the cane's red and white stripes
        alpha: { start: 1, end: 0 },
      })
      .setDepth(1e5 - 5);
    this.snow = scene.add
      .particles(0, 0, "flake", {
        emitting: false,
        maxAliveParticles: 2 * SNOW,
        lifespan: { min: 250, max: 500 },
        speed: { min: 30, max: 100 },
        gravityY: 120,
        tint: [0xeef4f8, 0xa9bcd6],
      })
      .setDepth(1e5 - 4);
  }

  /** (x, y) is where the Wichtel is drawn this frame, so the aura stays on him. */
  draw(n: Night, x: number, y: number, time: number, top: number) {
    const tier = n.tiers.aura;
    const reach = auraReach(tier) * n.wichtel.far; // the lantern's too
    for (let i = 0; i < GLINTS; i++) {
      const glint = this.glints[i].setVisible(tier > 0);
      if (tier === 0) continue;
      const outer = i < OUTER;
      const angle = outer ? time * ORBIT + (i * Math.PI * 2) / OUTER : time * SWIRL + i;
      const r = outer ? reach : reach * INNER;
      const gy = Math.round(y - MIDDLE + Math.sin(angle) * r);
      glint
        .setPosition(Math.round(x + Math.cos(angle) * r), gy)
        .setTexture((Math.floor(time * TWINKLE) + i) % 3 === 0 ? "glint" : "sparkle")
        .setDepth(gy + MIDDLE - top);
    }
    this.hug(n, top);
    this.ring(n, x, y);
    this.shard(n, x, y, top);
    this.wind(n, time, top);
    const flying = n.cane.out >= 0 && !n.asleep && !n.won; // a stopped night leaves no cane hanging in the air
    this.cane.setVisible(flying);
    if (!flying) return;
    // Drawn from where he is drawn, as the aura is, so the cane keeps step with him between simulation steps.
    const cy = Math.round(y + n.cane.y[0] - n.wichtel.y);
    this.cane
      .setPosition(Math.round(x + n.cane.x[0] - n.wichtel.x), cy - MIDDLE)
      .setAngle(Math.round((time * SPIN) / 90) * 90) // quarter turns, so the pixels stay square
      .setDepth(cy - top + 1);
    const dot = Math.floor(time * TRAIL); // by time, so a fast display draws no thicker trail
    if (dot !== this.dot) this.trail.emitParticleAt(this.cane.x, this.cane.y);
    this.dot = dot;
  }

  /** The icicle flying from him, turned the way it flies in eighths of a turn, so its pixels stay crisp. */
  private shard(n: Night, x: number, y: number, top: number) {
    const { icicle } = n;
    const flying = icicle.out >= 0 && !n.asleep && !n.won; // as the cane
    this.icicle.setVisible(flying);
    if (!flying) return;
    const iy = Math.round(y + icicle.y - n.wichtel.y);
    this.icicle
      .setPosition(Math.round(x + icicle.x - n.wichtel.x), iy - MIDDLE)
      .setRotation(Math.round(Math.atan2(icicle.dy, icicle.dx) / (Math.PI / 4)) * (Math.PI / 4))
      .setDepth(iy - top + 1);
  }

  /** The toy soldier tottering to its grump, flipped the way it walks, and its pop of flakes. */
  private wind(n: Night, time: number, top: number) {
    const { toy } = n;
    const walking = toy.out >= 0 && !n.asleep && !n.won;
    this.toy.setVisible(walking);
    if (walking) {
      const y = Math.round(toy.y);
      const x = Math.round(toy.x);
      if (x !== this.toy.x) this.toy.setFlipX(x < this.toy.x); // facing the way it walks
      this.toy
        .setPosition(x, y - (Math.floor(time / TOTTER) % 2)) // a hop every other step
        .setDepth(y - top + 0.5);
    }
    if (toy.since < this.popAt) this.snow.explode(POPS, toy.x, toy.y - MIDDLE / 2);
    this.popAt = toy.since;
  }

  /** The bells' ring grows out to its reach around him and fades. */
  private ring(n: Night, x: number, y: number) {
    const t = n.bells.since / CHIME_FOR;
    const ringing = t < 1 && !n.asleep && !n.won;
    this.chime.setVisible(ringing);
    if (ringing)
      this.chime
        .setTexture(CHIMES[n.tiers.bells - 1])
        .setPosition(x, y - MIDDLE)
        .setScale((0.5 + t / 2) * n.wichtel.far)
        .setAlpha(1 - t)
        .setDepth(1e5 - 6);
  }

  /** A lobbed snowball arcs from where it was thrown to where it lands, then its burst ring fades there. */
  private hug(n: Night, top: number) {
    const { hug } = n;
    const flying = hug.out >= 0 && !n.asleep && !n.won; // as the cane
    this.snowball.setVisible(flying);
    this.landing.setVisible(flying);
    if (flying) {
      const t = hug.out / FLIGHT;
      const y = Math.round(Phaser.Math.Linear(hug.fromY, hug.y, t));
      this.landing.setPosition(Math.round(Phaser.Math.Linear(hug.fromX, hug.x, t)), y);
      this.snowball
        .setPosition(
          Math.round(Phaser.Math.Linear(hug.fromX, hug.x, t)),
          y - MIDDLE - Math.round(Math.sin(Math.PI * t) * LOB),
        )
        .setDepth(y - top + 1);
    }
    if (hug.since < this.burstAt) this.snow.explode(SNOW, hug.x, hug.y - MIDDLE);
    this.burstAt = hug.since;
    const bursting = hug.since < BURST_FOR && !n.asleep && !n.won;
    this.burst.setVisible(bursting);
    if (bursting)
      this.burst
        .setPosition(Math.round(hug.x), Math.round(hug.y))
        .setScale(n.wichtel.far)
        .setAlpha(1 - hug.since / BURST_FOR)
        .setDepth(-1e5 + 3); // on the snow, under the grumps it hugs
  }
}
