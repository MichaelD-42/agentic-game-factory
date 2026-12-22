import { GENERAL, MAX, rooted, type Horde } from "./horde";
import { calmBy, nearest, type Crumbs } from "./cookies";
import type { Wichtel } from "./walk";
import type { Tiers } from "./gifts";

export const PINS = 2; // rolling at once: the Double roll's, one each way
const FIRST = 0.5; // s after the pick to the first roll, so a new gift shows at once
const EVERY = 3.4; // s between two rolls at tier 1
const TIER = 0.25; // s less per tier
const ROLLS = 130; // px/s it rolls
const REACH = 110; // px it rolls out before it comes back
export const HALF = 15; // px to either side of its way it flattens: far wider than the cane, that is what it is for
const THICK = 5; // px it reaches ahead
const POINTS = 4; // grump points a tier it takes from each grump it rolls over, out and again back
const FLAT = 1.2; // s a grump it rolled over lies flat

/** Pipari's rolling pin: rolls out at the nearest grump and back to him, flattens everyone in a broad lane, and they lie there a
 * moment; the Double roll sends one each way. */
export class Pin {
  out = -1; // s into the roll; -1 while it is home
  rolling = 0; // pins of this roll
  readonly x = new Float64Array(PINS);
  readonly y = new Float64Array(PINS);
  dx = 1; // the first one's way out; the second's is opposite
  dy = 0;
  readonly flat = new Float32Array(MAX); // s left each grump lies flat
  private wait = FIRST;
  private back = false;
  private readonly hit = new Uint8Array(MAX * PINS); // grumps each already rolled over on this way

  step(w: Wichtel, horde: Horde, crumbs: Crumbs, t: Tiers, dt: number) {
    for (let i = 0; i < MAX; i++) this.flat[i] = horde.grumpy(i) ? Math.max(0, this.flat[i] - dt) : 0;
    if (t.pin === 0) return 0;
    if (this.out < 0) {
      this.wait -= dt;
      if (this.wait <= 0) this.launch(w, horde, t.double > 0 ? PINS : 1);
      return 0;
    }
    this.out += dt;
    const far = REACH * w.far;
    const gone = this.out * ROLLS;
    if (gone >= 2 * far) {
      this.out = -1;
      this.wait = EVERY - (t.pin - 1) * TIER;
      return 0;
    }
    if (gone >= far && !this.back) {
      this.back = true;
      this.hit.fill(0);
    }
    const along = far - Math.abs(far - gone);
    let calmed = 0;
    for (let k = 0; k < this.rolling; k++) {
      const way = k === 0 ? 1 : -1;
      this.x[k] = w.x + this.dx * along * way;
      this.y[k] = w.y + this.dy * along * way;
      calmed += this.flatten(k, horde, crumbs, POINTS * t.pin);
    }
    return calmed;
  }

  /** Pin k rolls over every grump under it, once on each way; a boss is too big to lie flat. */
  private flatten(k: number, horde: Horde, crumbs: Crumbs, points: number) {
    let calmed = 0;
    for (let i = 0; i < MAX; i++) {
      const h = k * MAX + i;
      if (!horde.grumpy(i)) this.hit[h] = 0; // a slot freed and refilled holds a new grump
      if (!horde.grumpy(i) || this.hit[h] || !this.under(k, horde, i)) continue;
      this.hit[h] = 1;
      calmed += calmBy(horde, crumbs, i, points);
      if (horde.kind[i] !== GENERAL && !rooted(horde.kind[i]) && horde.grumpy(i))
        this.flat[i] = horde.held[i] = FLAT;
    }
    return calmed;
  }

  private under(k: number, horde: Horde, i: number) {
    const ex = horde.x[i] - this.x[k];
    const ey = horde.y[i] - this.y[k];
    const r = horde.radius(i);
    return (
      Math.abs(ex * this.dx + ey * this.dy) < THICK + r && Math.abs(ey * this.dx - ex * this.dy) < HALF + r
    );
  }

  private launch(w: Wichtel, horde: Horde, count: number) {
    const i = nearest(w, horde);
    if (i < 0) return; // nobody about: it waits
    const d = Math.hypot(horde.x[i] - w.x, horde.y[i] - w.y);
    this.dx = d > 0 ? (horde.x[i] - w.x) / d : w.facing;
    this.dy = d > 0 ? (horde.y[i] - w.y) / d : 0;
    this.rolling = count;
    this.out = 0;
    this.back = false;
    this.hit.fill(0);
    this.x.fill(w.x);
    this.y.fill(w.y);
  }
}
