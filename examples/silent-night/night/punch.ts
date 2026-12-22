import Phaser from "phaser";
import { GENERAL, MAX, type Horde } from "./horde";
import { FLASH } from "./kinds";
import { play } from "./sound";

const SPRING = 0.28; // s a hit grump wobbles
const BRIGHT = 0x8890a0; // a hit's white, added to the picture
const DIM = 0x40444c; // a boss's: his face still shows, the Yeti's white fur too
const SEEN = 0.35; // s from one white flash of a boss to the next: hit after hit, his face would never show
const SQUASH = 0.34; // how far it squashes at first; a boss a quarter of that
const SHOVE = 4; // px the hit throws its picture back: looks only, its place in the night stays
const POP = 0.3; // s a calmed grump pops up
const SWELL = 0.45; // and by how much
const BLUSH = 0.08; // s it is all pink
const HEARTS = 24; // in the air at once: more would hide the next attack
const FLOAT = 0.9; // s a heart rises
const RISE = 22; // px
const CHIPS = 4; // cookie crumbs a hit knocks off
const FLYING = 100; // of them at once

/** What a hit and a smile look like: a hit grump squashes and bounces back while crumbs fly off the cookie; a calmed one
 * pops, pink for a blink, and sends up a heart. Never more than the pools hold, and each under what stands before it. */
export class Punch {
  dx = 0; // px slot i's picture is off its place, after `at`
  pink = false; // whether it is all pink
  white = 0; // the light a hit throws on it, 0 for none
  readonly hearts: Phaser.GameObjects.Image[]; // read by tests
  private readonly left = new Float32Array(HEARTS); // s each heart still rises
  private readonly fromX = new Float32Array(HEARTS);
  private readonly fromY = new Float32Array(HEARTS);
  private next = 0;
  private readonly hit = new Float32Array(MAX); // s left of slot i's wobble
  private readonly side = new Float32Array(MAX); // which way it was thrown
  private readonly pop = new Float32Array(MAX); // s left of its pop
  private readonly flash = new Float32Array(MAX); // last frame's
  private readonly chips: Phaser.GameObjects.Particles.ParticleEmitter;
  private last = 0;
  private blinked = -SEEN; // when a boss last went white
  private dt = 0;

  constructor(scene: Phaser.Scene) {
    this.hearts = Array.from({ length: HEARTS }, () => scene.add.image(0, 0, "heart").setVisible(false));
    this.chips = scene.add
      .particles(0, 0, "flake", {
        emitting: false,
        maxAliveParticles: FLYING,
        lifespan: { min: 180, max: 380 },
        speed: { min: 40, max: 110 },
        gravityY: 260,
        scale: { min: 0.5, max: 1.5 },
        tint: [0xd9a066, 0x8a5a38, 0xfde68a],
      })
      .setDepth(1e5 - 5);
  }

  /** Starts a frame: `time` in s, `top` the view's top edge, as everything that stands sorts by. */
  step(time: number, top: number) {
    this.dt = Phaser.Math.Clamp(time - this.last, 0, 0.1);
    this.last = time;
    for (let k = 0; k < HEARTS; k++) {
      if (this.left[k] <= 0) continue;
      this.left[k] -= this.dt;
      const t = 1 - this.left[k] / FLOAT;
      this.hearts[k]
        .setVisible(this.left[k] > 0)
        .setPosition(
          Math.round(this.fromX[k] + Math.sin(t * 7 + k) * 2),
          Math.round(this.fromY[k] - RISE * (1 - (1 - t) ** 2)),
        )
        .setAlpha(t < 0.6 ? 1 : (1 - t) / 0.4)
        .setDepth(this.fromY[k] - top + 0.6);
    }
  }

  /** Slot i's wobble and pop this frame, scaled onto `image`; a hit shows as its flash rising. */
  at(horde: Horde, i: number, image: Phaser.GameObjects.Image, wx: number) {
    const boss = horde.kind[i] === GENERAL;
    if (horde.flash[i] > this.flash[i]) {
      this.hit[i] = SPRING;
      this.side[i] = horde.x[i] < wx ? -1 : 1;
      this.chips.explode(CHIPS, horde.x[i] - this.side[i] * 4, horde.y[i] - 8);
      play("hit", 0, horde.x[i] - wx);
      if (boss && this.last - this.blinked > SEEN) this.blinked = this.last;
    }
    this.flash[i] = horde.flash[i];
    this.white = this.glow(boss, horde.flash[i]);
    const wasMoving = this.hit[i] > 0 || this.pop[i] > 0;
    this.hit[i] = Math.max(0, this.hit[i] - this.dt);
    this.pop[i] = Math.max(0, this.pop[i] - this.dt);
    this.pink = this.pop[i] > POP - BLUSH;
    const h = this.hit[i] / SPRING;
    const wobble = h * Math.cos((1 - h) * 9) * SQUASH * (boss ? 0.25 : 1);
    const swell = Math.sin((this.pop[i] / POP) * Math.PI) * SWELL * (boss ? 0.25 : 1);
    this.dx = boss ? 0 : Math.round(this.side[i] * SHOVE * h * h);
    if (wasMoving) image.setScale(1 + wobble + swell * 0.6, 1 - wobble + swell); // else a quirk may hold its scale
  }

  private glow(boss: boolean, flash: number) {
    if (boss) return this.last - this.blinked < FLASH ? DIM : 0;
    return flash > 0 ? BRIGHT : 0;
  }

  /** Slot i smiles: it pops, and a heart goes up. */
  smile(i: number, x: number, y: number) {
    this.pop[i] = POP;
    const k = this.next;
    if (this.left[k] > 0) return; // the pool is in the air
    this.next = (k + 1) % HEARTS;
    this.left[k] = FLOAT;
    this.fromX[k] = x;
    this.fromY[k] = y - 14;
  }

  /** A freed slot's next grump starts still. */
  clear(i: number, image: Phaser.GameObjects.Image) {
    if (this.hit[i] > 0 || this.pop[i] > 0) image.setScale(1);
    this.hit[i] = this.pop[i] = this.flash[i] = 0;
  }
}
