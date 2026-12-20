import type Phaser from "phaser";
import { CALM, MAX, type Horde } from "./horde";
import type { Juice } from "./juice";
import type { Night } from "./night";

const STOP = 120; // ms everything stands still on the last hit
const SLOW = 800; // ms, the stop included, until the night runs at full speed again
const PACE = 0.25; // the speed between them
const START = 0.2; // s of the night's own time into the win the wave sets off: as the slow motion ends
const SPEED = 380; // px/s it runs: the farthest grump in view smiles before the snow globe pops
export const RIPPLE = 64; // px: the baked ring's radius
const FADE = 420; // px out at which the ring is gone
const HOP = 6; // px a grump hops as the wave reaches it
const HOPS = 0.3; // s the hop lasts

/** The boss's finale: the last hit plays in slow motion, then a wave of smiles runs outward from him and every grump it
 * reaches smiles and hops. */
export class Smiles {
  private readonly scene: Phaser.Scene;
  private readonly juice: Juice;
  private readonly rings: Phaser.GameObjects.Image[] = [];
  time = 0; // ms of the night drawn: slower than the clock on the wall in the slow motion
  private real = 0; // ms since the win
  private begun = false;
  private since = 0; // s of the night's own time since the win
  private readonly far = new Float32Array(MAX).fill(-1); // px from the boss of each grump the win calmed, else -1

  constructor(scene: Phaser.Scene, juice: Juice) {
    this.scene = scene;
    this.juice = juice;
    for (const colour of [0xfde68a, 0xf472b6])
      this.rings.push(
        scene.add
          .image(0, 0, "ripple")
          .setTint(colour)
          .setDepth(1e5 - 5)
          .setVisible(false),
      );
    this.pace(1); // a night left mid-finale leaves its scene slowed
  }

  /** The time this frame lasts for the night: `delta`, or less in the win's slow motion. */
  slow(n: Night, delta: number) {
    if (!n.won) {
      this.time += delta;
      return delta;
    }
    this.real += delta;
    const pace = this.real < STOP ? 0 : this.real < SLOW ? PACE : 1;
    this.pace(pace);
    this.since += (delta * pace) / 1000;
    this.time += delta * pace;
    return delta * pace;
  }

  private pace(pace: number) {
    this.scene.tweens.timeScale = this.scene.time.timeScale = pace;
    this.juice.pace(pace);
  }

  /** Before the crowd draws the winning frame, or all of it would smile for that one frame. */
  begin({ won, horde, general: { slot } }: Night) {
    if (!won || this.begun) return;
    this.begun = true;
    for (let i = 0; i < MAX; i++)
      if (i !== slot && horde.alive[i] && horde.calm[i] === CALM)
        this.far[i] = Math.hypot(horde.x[i] - horde.x[slot], horde.y[i] - horde.y[slot]);
    for (const ring of this.rings) ring.setPosition(Math.round(horde.x[slot]), Math.round(horde.y[slot]));
  }

  /** Whether grump i shows its smile. */
  smiling(horde: Horde, i: number) {
    return horde.calm[i] > 0 && this.reached(i) >= 0;
  }

  /** px grump i is off the snow in its hop. */
  hop(i: number) {
    const t = this.reached(i) / HOPS;
    return this.far[i] < 0 || t < 0 || t > 1 ? 0 : Math.round(Math.sin(t * Math.PI) * HOP);
  }

  /** s since the wave reached grump i, below 0 until it does. */
  private reached(i: number) {
    return this.far[i] < 0 ? 0 : this.since - START - this.far[i] / SPEED;
  }

  draw() {
    this.rings.forEach((ring, k) => {
      const r = (this.since - START) * SPEED - k * 12;
      ring
        .setVisible(r > 0 && r < FADE)
        .setScale(Math.max(0, r) / RIPPLE)
        .setAlpha(1 - r / FADE);
    });
  }
}
