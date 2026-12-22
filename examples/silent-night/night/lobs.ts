import type { Wichtel } from "./walk";

/** Snowballs lobbed at a spot on the snow: a fixed pool in typed arrays, so a step allocates nothing. One lands only where
 * it was aimed, so a Wichtel who walks off that spot is missed. */
export class Lobs {
  readonly fromX: Float32Array;
  readonly fromY: Float32Array;
  readonly toX: Float32Array; // where it lands, its shadow on the snow
  readonly toY: Float32Array;
  readonly land: Float32Array; // s until it lands; 0 is a free slot
  readonly air: number; // s each flies, the last of `land`: before that it waits in the thrower's hand
  readonly size: number; // px: each one's body where it lands
  private readonly landed: Uint8Array; // landed on this step
  hitX = 0; // where the last snowball `strike` spent landed
  hitY = 0;

  constructor(n: number, air: number, size: number) {
    this.fromX = new Float32Array(n);
    this.fromY = new Float32Array(n);
    this.toX = new Float32Array(n);
    this.toY = new Float32Array(n);
    this.land = new Float32Array(n);
    this.landed = new Uint8Array(n);
    this.air = air;
    this.size = size;
  }

  /** A snowball from (fx, fy) to (tx, ty), thrown after `wait` s; false when the pool is full. A slot that landed this step
   * stays its landed snowball's until the next, so that one can still `strike`. */
  lob(fx: number, fy: number, tx: number, ty: number, wait: number) {
    let k = 0;
    while (k < this.land.length && (this.land[k] > 0 || this.landed[k])) k++;
    if (k === this.land.length) return false;
    this.fromX[k] = fx;
    this.fromY[k] = fy;
    this.toX[k] = tx;
    this.toY[k] = ty;
    this.land[k] = wait + this.air;
    return true;
  }

  /** Every snowball flies on; one that lands this step can `strike` until the next. */
  step(dt: number) {
    for (let k = 0; k < this.land.length; k++) {
      this.landed[k] = 0;
      if (this.land[k] <= 0) continue;
      this.land[k] -= dt;
      if (this.land[k] > 1e-6) continue; // summed 1/60 steps land a hair off zero
      this.land[k] = 0;
      this.landed[k] = 1;
    }
  }

  /** Whether snowball k landed this step. */
  fell(k: number) {
    return this.landed[k] === 1;
  }

  /** A snowball that landed this step on the Wichtel is spent on him: true once one does. */
  strike(w: Wichtel, body: number) {
    for (let k = 0; k < this.land.length; k++) {
      if (!this.landed[k] || Math.hypot(this.toX[k] - w.x, this.toY[k] - w.y) >= body + this.size) continue;
      this.landed[k] = 0;
      this.hitX = this.toX[k];
      this.hitY = this.toY[k];
      return true;
    }
    return false;
  }
}
