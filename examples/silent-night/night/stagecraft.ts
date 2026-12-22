import type Phaser from "phaser";
import type { Shades } from "./shades";

/** A little scene of the background: how many pictures it needs, how far it reaches to either side of its middle, how long it
 * plays, and what its cast does at second `t` of it. At 0 they wait for him to come into view; past `long` they stay as they end. */
export type Tale = { cast: number; wide: number; long: number; play: Play };
export type Play = (s: Stage, t: number) => unknown;

const TALL = 40; // px: a picture as tall hides him, so it turns see-through where he is behind it
const SMALL = 14; // px across: what flies, a flake or a heart, is no wider and casts no shadow
const VEIL = 0.45;

/** Where the cast stands: each `put` draws picture `k` at (dx, dy) from the scene's middle. */
export class Stage {
  readonly cast: Phaser.GameObjects.Image[]; // read by tests
  x = 0;
  y = 0;
  top = 0; // the view's
  wx = 0; // the Wichtel
  wy = 0;
  private last: Phaser.GameObjects.Image;
  private readonly shades: Shades;

  constructor(scene: Phaser.Scene, size: number, shades: Shades) {
    this.shades = shades;
    this.cast = Array.from({ length: size }, () => scene.add.image(0, 0, "heart").setOrigin(0.5, 1));
    this.last = this.cast[0];
    this.hide();
  }

  hide() {
    for (const image of this.cast) image.setVisible(false);
  }

  /** `up`: px over the ground, which its depth does not follow. */
  put(k: number, key: string, dx: number, dy: number, up = 0) {
    const x = Math.round(this.x + dx);
    const y = Math.round(this.y + dy);
    this.last = this.cast[k].setTexture(key);
    const { width, height } = this.last;
    const hides = height > TALL && this.wy < y && this.wy > y - height && Math.abs(this.wx - x) < width / 2;
    this.last
      .setPosition(x, y - Math.round(up))
      .setDepth(y - this.top)
      .setFlipX(false)
      .setAngle(0)
      .setAlpha(hides ? VEIL : 1)
      .setVisible(true);
    if (width > SMALL) this.shades.cast(x, y - 1, width);
    return this;
  }

  /** The last one put looks left. */
  flip(left: boolean) {
    this.last.setFlipX(left);
    return this;
  }

  /** The last one put leans by `angle` degrees. */
  turn(angle: number) {
    this.last.setAngle(angle);
    return this;
  }

  /** Flat on the ground, under everyone. */
  lay(k: number, key: string, dx: number, dy: number) {
    this.put(k, key, dx, dy).last.setDepth(-1e5);
  }

  away(k: number) {
    this.cast[k].setVisible(false);
    return this;
  }
}

/** How much of the time from `a` to `b` is over at `t`, 0 to 1. */
export const part = (t: number, a: number, b: number) => Math.min(1, Math.max(0, (t - a) / (b - a)));
/** From `from` to `to` in that time. */
export const go = (t: number, a: number, b: number, from: number, to: number) =>
  from + (to - from) * part(t, a, b);
/** Which of two frames shows, `rate` a second. */
export const beat = (t: number, rate: number) => Math.floor(t * rate) % 2;
/** px up in hops, `rate` a second. */
export const hop = (t: number, rate: number, high: number) => Math.abs(Math.sin(t * rate * Math.PI)) * high;
/** Plays the first of `list` whose end, in s, is still to come. */
export const beats =
  (list: readonly (readonly [until: number, does: Play])[]): Play =>
  (s, t) => {
    for (const [until, does] of list) if (t < until) return does(s, t);
  };
