import type { Wichtel } from "./walk";

// The Grumpy Fir's roots: a line of them marked on the snow, which then come up one after another.

export const ROOTS = 9; // in a line
export const SPACED = 16; // px between two
export const AFTER = 0.07; // s between two coming up
export const STAY = 0.6; // s each stands out of the snow
export const SIZE = 8; // px: a root's body

/** One line of roots, in typed arrays, so a step allocates nothing. */
export class Roots {
  readonly x = new Float32Array(ROOTS);
  readonly y = new Float32Array(ROOTS);
  readonly life = new Float32Array(ROOTS); // s until it goes back under: more than STAY while it still waits its turn, 0 once gone
  marked = false; // the line shows on the snow: the warning
  private spent = false; // this line has cost its mug

  /** Marks the line from (fromX, fromY) on through (toX, toY). */
  warn(fromX: number, fromY: number, toX: number, toY: number) {
    const d = Math.hypot(toX - fromX, toY - fromY) || 1;
    for (let k = 0; k < ROOTS; k++) {
      this.x[k] = fromX + ((toX - fromX) / d) * SPACED * (k + 1);
      this.y[k] = fromY + ((toY - fromY) / d) * SPACED * (k + 1);
    }
    this.marked = true;
    this.spent = false;
  }

  /** The marked line comes up, the nearest to him first. */
  burst() {
    this.marked = false;
    for (let k = 0; k < ROOTS; k++) this.life[k] = STAY + AFTER * k;
  }

  step(dt: number) {
    for (let k = 0; k < ROOTS; k++) this.life[k] = Math.max(0, this.life[k] - dt);
  }

  /** Whether root k stands out of the snow. */
  up(k: number) {
    return this.life[k] > 0 && this.life[k] <= STAY;
  }

  /** The root that reaches the Wichtel's `body` now, once a line; -1 for none. */
  hit(w: Wichtel, body: number) {
    for (let k = 0; k < ROOTS && !this.spent; k++)
      if (this.up(k) && Math.hypot(this.x[k] - w.x, this.y[k] - w.y) < body + SIZE) {
        this.spent = true;
        return k;
      }
    return -1;
  }

  /** All go back under. */
  clear() {
    this.marked = false;
    this.life.fill(0);
  }
}
