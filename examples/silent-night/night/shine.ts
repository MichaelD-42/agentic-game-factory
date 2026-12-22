import Phaser from "phaser";
import { CANES, LIGHTS, auraReach } from "./glitter";
import { FLIGHT, LOB } from "./snowball";
import { CHIMES, SLEIGH } from "./bells";
import { PARADE } from "./toy";
import { VOLLEY } from "./icicle";
import { Poofs } from "./poofs";
import { play } from "./sound";
import type { Night } from "./night";

const OUTER = 24; // sparkles on the aura's edge, where it calms
const GLINTS = OUTER + 14; // and an inner ring, so the aura reads as a cloud of glitter, not a few specks
const STRIPS = 60; // strips of the Northern lights' curtain, green and pink in bands
const DRIFT = 0.3; // rad per second the curtain turns
const SWAY = 3; // rad per second its strips rise, sink and glow
const ORBIT = 1.5; // rad per second the outer ring turns
const SWIRL = -2.4; // rad per second the inner ring turns, the other way
const INNER = 0.55; // share of the reach the inner ring circles at
const TWINKLE = 8; // swaps a second between a big and a small glint
const MIDDLE = 14; // px above the feet: the Wichtel's middle, where the aura circles and the cane flies
const SPIN = 900; // degrees the cane turns per second
const LOB_HEIGHT = 28; // px a snowball rises at the top of its arc
const TRAIL = 60; // dots a second the flying cane leaves behind
const SNOW = 24; // flakes the snowball bursts into
const BURST_FOR = 0.3; // s the hug's burst ring shows, fading
const POP_FOR = 0.3; // s the ring of a Toy parade's pop shows, growing and fading
const POP_RINGS = ["pop-0", "pop-1", "pop-2"]; // drawn at three sizes: scaled, its 1 px line broke up
const POPS = 16; // flakes a toy soldier pops into
const TOTTER = 0.1; // s per step of a walking toy soldier
const CHIME_FOR = 0.4; // s the bells' ring shows, growing out to its reach and fading

/** Draws the glitter aura, the candy cane, the snowball hug, the jingle bells, the icicle and the wind-up toy: images made once, moved every frame. */
export class Shine {
  private readonly glints: Phaser.GameObjects.Image[] = [];
  private readonly curtain: Phaser.GameObjects.Image[] = [];
  private readonly canes: Phaser.GameObjects.Image[] = [];
  private readonly snowballs: Phaser.GameObjects.Image[] = [];
  private readonly bursts: Phaser.GameObjects.Image[] = [];
  private readonly chime: Phaser.GameObjects.Image;
  private readonly icicles: Phaser.GameObjects.Image[] = [];
  private readonly toys: Phaser.GameObjects.Image[] = [];
  private readonly pops: Phaser.GameObjects.Image[] = []; // the ring of each Toy parade pop, over the crowd
  private readonly landings: Phaser.GameObjects.Image[] = []; // each flying snowball's shadow on the snow
  readonly trail: Phaser.GameObjects.Particles.ParticleEmitter; // read by tests
  private readonly snow: Phaser.GameObjects.Particles.ParticleEmitter;
  private dot = 0; // the trail's last dot, counted from the scene's start
  private readonly popAt = new Float32Array(PARADE).fill(Infinity); // s since each toy last popped, last frame
  private burstAt = Infinity; // s since the last burst, last frame: it falls as a new one lands

  private readonly poofs: Poofs;

  constructor(scene: Phaser.Scene) {
    this.poofs = new Poofs(scene, LOB + PARADE);
    for (let i = 0; i < GLINTS; i++) this.glints.push(scene.add.image(0, 0, "sparkle").setVisible(false));
    for (let i = 0; i < STRIPS; i++)
      this.curtain.push(
        scene.add
          .image(0, 0, i % 10 < 6 ? "curtain" : "curtain-pink")
          .setOrigin(0.5, 1)
          .setVisible(false),
      );
    for (let k = 0; k < CANES; k++) this.canes.push(scene.add.image(0, 0, "cane").setVisible(false));
    for (let k = 0; k < LOB; k++) {
      this.snowballs.push(scene.add.image(0, 0, "snowball").setVisible(false));
      this.bursts.push(scene.add.image(0, 0, "burst").setVisible(false));
      this.landings.push(
        scene.add
          .image(0, 0, "shadow")
          .setAlpha(0.6)
          .setDepth(-1e5 + 1)
          .setVisible(false),
      );
    }
    for (let k = 0; k < VOLLEY; k++) this.icicles.push(scene.add.image(0, 0, "icicle").setVisible(false));
    for (let k = 0; k < PARADE; k++) {
      this.toys.push(scene.add.image(0, 0, "toy").setOrigin(0.5, 1).setVisible(false));
      this.pops.push(
        scene.add
          .image(0, 0, "pop-0")
          .setTint(0xf472b6) // glitter pink: white got lost in the pop's flakes, red on the stormy grumps
          .setDepth(1e5 - 3.5)
          .setVisible(false),
      );
    }
    this.chime = scene.add.image(0, 0, CHIMES[0]).setVisible(false);
    this.trail = scene.add
      .particles(0, 0, "flake", {
        emitting: false,
        maxAliveParticles: 60,
        lifespan: 450,
        tint: { onEmit: () => (this.dot % 4 < 2 ? 0xc8423b : 0xeef4f8) }, // the cane's red and white stripes
        alpha: { start: 1, end: 0 },
      })
      .setDepth(1e5 - 5);
    this.snow = scene.add
      .particles(0, 0, "flake", {
        emitting: false,
        maxAliveParticles: LOB * SNOW,
        lifespan: { min: 250, max: 500 },
        speed: { min: 30, max: 100 },
        gravityY: 120,
        tint: [0xeef4f8, 0xa9bcd6],
      })
      .setDepth(1e5 - 4);
  }

  /** (x, y) is where the Wichtel is drawn this frame, so the aura stays on him. */
  draw(n: Night, x: number, y: number, time: number, top: number) {
    this.cloud(n, x, y, time, top);
    this.poofs.draw(time);
    this.hug(n, time, top);
    this.ring(n, x, y);
    this.shard(n, x, y, top);
    this.wind(n, time, top);
    this.whirl(n, x, y, time, top);
  }

  /** The aura's two rings of glints, and the Northern lights' curtain along the outer one. */
  private cloud(n: Night, x: number, y: number, time: number, top: number) {
    const tier = n.tiers.aura;
    const lights = n.tiers.lights > 0;
    const reach = auraReach(tier) * n.wichtel.far * (lights ? LIGHTS : 1); // the lantern's and the Northern lights' too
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
    for (let i = 0; i < STRIPS; i++) {
      const strip = this.curtain[i].setVisible(lights);
      if (!lights) continue;
      const angle = time * DRIFT + (i * Math.PI * 2) / STRIPS;
      const gy = Math.round(y - MIDDLE + Math.sin(angle) * reach);
      strip
        .setPosition(Math.round(x + Math.cos(angle) * reach), gy + Math.round(Math.sin(i + time * SWAY) * 2))
        .setAlpha(0.65 + 0.35 * Math.sin(i * 0.7 + time * SWAY))
        .setDepth(gy + MIDDLE - top);
    }
  }

  /** The cane, or the Candy whirl's two, flying round him, drawn from where he is drawn, as the aura is, so they keep step
   * with him between simulation steps; each leaves a trail. */
  private whirl(n: Night, x: number, y: number, time: number, top: number) {
    const { cane } = n;
    const flying = cane.out >= 0 && !n.asleep && !n.won; // a stopped night leaves no cane hanging in the air
    const shown = cane.whirling ? CANES : 1;
    for (let k = 0; k < CANES; k++) {
      const image = this.canes[k].setVisible(flying && k < shown);
      if (!image.visible) continue;
      const cy = Math.round(y + cane.y[k] - n.wichtel.y);
      image
        .setPosition(Math.round(x + cane.x[k] - n.wichtel.x), cy - MIDDLE)
        .setAngle(Math.round((time * SPIN) / 90) * 90) // quarter turns, so the pixels stay square
        .setDepth(cy - top + 1);
    }
    if (!flying) return;
    const dot = Math.floor(time * TRAIL); // by time, so a fast display draws no thicker trail
    for (let k = 0; k < shown && dot !== this.dot; k++)
      this.trail.emitParticleAt(this.canes[k].x, this.canes[k].y);
    this.dot = dot;
  }

  /** Each icicle flying from him, turned the way it flies in eighths of a turn, so its pixels stay crisp. */
  private shard(n: Night, x: number, y: number, top: number) {
    const { icicle } = n;
    for (let k = 0; k < VOLLEY; k++) {
      const flying = icicle.out[k] >= 0 && !n.asleep && !n.won; // as the cane
      const image = this.icicles[k];
      if (flying && !image.visible) play("icicle");
      image.setVisible(flying);
      if (!flying) continue;
      const iy = Math.round(y + icicle.y[k] - n.wichtel.y);
      image
        .setPosition(Math.round(x + icicle.x[k] - n.wichtel.x), iy - MIDDLE)
        .setRotation(Math.round(Math.atan2(icicle.dy[k], icicle.dx[k]) / (Math.PI / 4)) * (Math.PI / 4))
        .setDepth(iy - top + 1);
    }
  }

  /** Each toy soldier tottering to its grump, flipped the way it walks, and its pop of flakes. */
  private wind(n: Night, time: number, top: number) {
    const { toy } = n;
    for (let k = 0; k < PARADE; k++) {
      const walking = toy.out[k] >= 0 && !n.asleep && !n.won;
      const image = this.toys[k].setVisible(walking);
      if (walking) {
        const y = Math.round(toy.y[k]);
        const x = Math.round(toy.x[k]);
        if (x !== image.x) image.setFlipX(x < image.x); // facing the way it walks
        image.setPosition(x, y - (Math.floor(time / TOTTER) % 2)).setDepth(y - top + 0.5); // a hop every other step
      }
      if (toy.since[k] < this.popAt[k]) {
        this.snow.explode(POPS, toy.x[k], toy.y[k] - MIDDLE / 2);
        this.poofs.rise(toy.x[k], toy.y[k] - MIDDLE / 2, time, top);
      }
      this.popAt[k] = toy.since[k];
      const t = toy.since[k] / POP_FOR;
      const popping = n.tiers.parade > 0 && t < 1 && !n.asleep && !n.won;
      this.pops[k].setVisible(popping);
      if (popping)
        this.pops[k]
          .setPosition(Math.round(toy.x[k]), Math.round(toy.y[k]) - MIDDLE)
          .setTexture(POP_RINGS[Math.floor(t * POP_RINGS.length)])
          .setAlpha(1 - t ** 3);
    }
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
        .setScale((0.5 + t / 2) * n.wichtel.far * (n.tiers.sleigh > 0 ? SLEIGH : 1))
        .setAlpha(1 - t)
        .setDepth(1e5 - 6);
  }

  /** Each lobbed snowball arcs from where it was thrown to where it lands, then its burst ring fades there. */
  private hug(n: Night, time: number, top: number) {
    const { hug } = n;
    const burst = hug.since < this.burstAt; // a new lob landed this frame
    this.burstAt = hug.since;
    const bursting = hug.since < BURST_FOR && !n.asleep && !n.won;
    for (let k = 0; k < LOB; k++) {
      const flying = hug.out[k] >= 0 && !n.asleep && !n.won; // as the cane
      this.snowballs[k].setVisible(flying);
      this.landings[k].setVisible(flying);
      if (flying) this.arc(n, k, top);
      if (burst && k < hug.landed) {
        this.snow.explode(SNOW, hug.x[k], hug.y[k] - MIDDLE);
        this.poofs.rise(hug.x[k], hug.y[k] - 2, time, top);
      }
      const ring = this.bursts[k].setVisible(bursting && k < hug.landed);
      if (ring.visible)
        ring
          .setPosition(Math.round(hug.x[k]), Math.round(hug.y[k]))
          .setScale(n.wichtel.far)
          .setAlpha(1 - hug.since / BURST_FOR)
          .setDepth(-1e5 + 3); // on the snow, under the grumps it hugs
    }
  }

  /** Snowball k and its shadow, part way along its lob. */
  private arc(n: Night, k: number, top: number) {
    const { hug } = n;
    const t = hug.out[k] / FLIGHT;
    const x = Math.round(Phaser.Math.Linear(hug.fromX, hug.x[k], t));
    const y = Math.round(Phaser.Math.Linear(hug.fromY, hug.y[k], t));
    this.landings[k].setPosition(x, y);
    this.snowballs[k]
      .setPosition(x, y - MIDDLE - Math.round(Math.sin(Math.PI * t) * LOB_HEIGHT))
      .setDepth(y - top + 1);
  }
}
