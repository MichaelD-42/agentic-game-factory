import type { Wichtel } from "./walk";

export const PUDDLES = 9; // at once: three throws' lumps
export const WIDE = 20; // px from its middle a puddle reaches to either side, and half as far up and down
const DRIES = 7; // s it stays sticky
const STICKY = 0.55; // the share of his speed he has in one

/** The sticky dough on the bakery's floor, a fixed pool in typed arrays: whoever thinks of it wades through at half pace. */
export class Dough {
  readonly x = new Float32Array(PUDDLES);
  readonly y = new Float32Array(PUDDLES);
  readonly left = new Float32Array(PUDDLES); // s until it is dry; 0 is a free slot

  /** A lump lands at (x, y); the oldest puddle makes room when all are taken. */
  spill(x: number, y: number) {
    let k = 0;
    for (let j = 1; j < PUDDLES; j++) if (this.left[j] < this.left[k]) k = j;
    this.x[k] = x;
    this.y[k] = y;
    this.left[k] = DRIES;
  }

  step(dt: number) {
    for (let k = 0; k < PUDDLES; k++) this.left[k] = Math.max(0, this.left[k] - dt);
  }

  /** The share of his speed the Wichtel has where he stands. */
  slows(w: Wichtel) {
    for (let k = 0; k < PUDDLES; k++)
      if (this.left[k] > 0 && Math.hypot(w.x - this.x[k], (w.y - this.y[k]) * 2) < WIDE) return STICKY;
    return 1;
  }
}
