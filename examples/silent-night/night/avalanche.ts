import { GENERAL, MAX, rooted, type Horde } from "./horde";
import type { Wichtel } from "./walk";

// The Grumpy Yeti's avalanche: a broad band of snow darkens, then the snow comes down it.

export const HALF = 34; // px either side of the band's middle
export const DOWN = 260; // px/s it comes down, far faster than he walks: he steps out of the band as it darkens
export const DEEP = 60; // px from its front to its tail
export const LONG = 220; // px above the Wichtel it starts, and below him it peters out: past the view's edges

/** One avalanche, straight down the slope through where the Wichtel stood. */
export class Avalanche {
  marked = false; // the band shows on the snow: the warning
  falls = false;
  x = 0; // its middle
  top = 0; // where it starts
  front = 0; // how far down its front is

  warn(w: Wichtel) {
    this.x = w.x;
    this.top = this.front = w.y - LONG;
    this.marked = true;
    this.falls = false;
  }

  start() {
    this.marked = false;
    this.falls = true;
  }

  /** The snow comes on and takes every grump in it along, but a boss, a train and a box. */
  step(horde: Horde, dt: number) {
    if (!this.falls) return;
    this.front += DOWN * dt;
    for (let i = 0; i < MAX; i++)
      if (
        horde.grumpy(i) &&
        horde.kind[i] !== GENERAL &&
        !rooted(horde.kind[i]) &&
        this.covers(horde.x[i], horde.y[i], 0)
      )
        horde.y[i] += DOWN * dt;
    if (this.front > this.top + 2 * LONG + DEEP) this.falls = false;
  }

  /** Whether the falling snow is at (x, y), a body of `reach` px. */
  covers(x: number, y: number, reach: number) {
    return (
      this.falls &&
      Math.abs(x - this.x) < HALF + reach &&
      y < this.front + reach &&
      y > this.front - DEEP - reach
    );
  }
}
