import { MAX, type Horde } from "./horde";
import { calmWithin, type Crumbs } from "./cookies";
import type { Wichtel } from "./walk";
import type { Tiers } from "./gifts";

const FIRST = 0.5; // s after the pick to the first bauble, so a new gift shows at once
const EVERY = 2; // s between baubles
const BEHIND = 16; // px behind him a bauble drops, clear of his back
export const LYING = 8; // baubles lying in the snow at once; a ninth takes the oldest one's place
const NEAR = 8; // px between a grump's edge and a bauble that pops it
export const BURST = 40; // px round a pop every grump is calmed some, as the snowball hug's burst
const POINTS = 4; // grump points a tier a pop takes from each grump in its burst: on a crowd, within 25 % of the other gifts
const GARLAND = 8; // grump points a tier a Bauble garland pop takes: its crumb alone calmed nothing on a crowd, under the 1.5x evolution bar (2026-12-13)

/** Baubles: every 2 s the Wichtel drops a glass bauble behind him; a grump that comes near pops it, calming the grumps round it;
 * with the Bauble garland each pop drops a crumb. */
export class Baubles {
  readonly x = new Float32Array(LYING);
  readonly y = new Float32Array(LYING);
  readonly alive = new Uint8Array(LYING);
  since = Infinity; // s since the last pop, for drawing it
  readonly pop = { x: 0, y: 0 }; // where the last one popped, made once so a pop allocates nothing
  popped = 0; // pops this night
  private wait = FIRST;
  private next = 0;

  step(w: Wichtel, horde: Horde, crumbs: Crumbs, t: Tiers, dt: number) {
    if (t.baubles === 0) return 0;
    this.since += dt;
    this.wait -= dt;
    if (this.wait <= 0) {
      this.wait += EVERY;
      this.drop(w);
    }
    let calmed = 0;
    for (let b = 0; b < LYING; b++) {
      if (!this.alive[b] || !this.touched(b, horde)) continue;
      this.alive[b] = 0;
      this.since = 0;
      this.pop.x = this.x[b];
      this.pop.y = this.y[b];
      this.popped++;
      if (t.garland > 0) crumbs.drop(this.pop.x, this.pop.y);
      calmed += calmWithin(
        horde,
        crumbs,
        this.pop,
        BURST * w.far,
        (t.garland > 0 ? GARLAND : POINTS) * t.baubles,
      );
    }
    return calmed;
  }

  /** Behind him: against the way he walks, or the way he faces while he stands. */
  private drop(w: Wichtel) {
    const v = Math.hypot(w.vx, w.vy);
    this.x[this.next] = w.x - (v > 0 ? w.vx / v : w.facing) * BEHIND;
    this.y[this.next] = w.y - (v > 0 ? w.vy / v : 0) * BEHIND;
    this.alive[this.next] = 1;
    this.next = (this.next + 1) % LYING;
  }

  private touched(b: number, horde: Horde) {
    for (let i = 0; i < MAX; i++)
      if (
        horde.grumpy(i) &&
        Math.hypot(horde.x[i] - this.x[b], horde.y[i] - this.y[b]) < NEAR + horde.radius(i)
      )
        return true;
    return false;
  }
}
