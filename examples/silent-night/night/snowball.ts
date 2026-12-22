import { GENERAL, MAX, type Horde } from "./horde";
import { calmWithin, nearest, type Crumbs } from "./cookies";
import type { Wichtel } from "./walk";
import type { Tiers } from "./gifts";

const FIRST = 0.5; // s after the pick to the first throw, so a new gift shows at once
const EVERY = 2; // s between snowballs at tier 1
const TIER = 0.25; // s less per tier
export const FLIGHT = 0.5; // s a snowball arcs to where its grump stood
export const BURST = 40; // px around the landing every grump gets a hug
const POINTS = 4; // grump points a tier the burst takes from each grump in it: at a flat 2, winning Aino made the next nights harder (sim, 2026-12-04)
const RETRY = 0.1; // s to the next look when no grump is in range

export const LOB = 3; // snowballs a Snowball fight lobs at once
const FIGHT = 3; // grump points a tier each of its snowballs takes: at 6, three snowballs calmed 3x the hug, past the 1.5x to 2.5x evolution bar (2026-12-13)

/** Aino's snowball hug: lobbed at the nearest grump, it bursts on him and takes grump points off every grump nearby; the
 * Snowball fight lobs three, each at its own grump, nearest first. */
export class Hug {
  readonly out = new Float64Array(LOB).fill(-1); // s into each one's flight; -1 while it does not fly. 64 bit, as every gift's flight: 32 bit rounding moved hits and replayed the seeded nights differently
  fromX = 0; // where they were thrown from
  fromY = 0;
  readonly x = new Float64Array(LOB); // where each lands: on its grump, followed while it flies
  readonly y = new Float64Array(LOB);
  private readonly target = new Int16Array(LOB).fill(-1); // each one's grump while it is followed; -1 once calmed or left
  since = Infinity; // s since the last burst, for drawing it
  landed = 0; // snowballs in that burst: a Snowball fight taken mid-lob changes only the next
  private wait = FIRST;
  private readonly at = { x: 0, y: 0 }; // a landing, made once so a burst allocates nothing
  private readonly flashes = new Float32Array(MAX); // each grump's hit flash before the burst

  step(w: Wichtel, horde: Horde, crumbs: Crumbs, t: Tiers, dt: number) {
    if (t.hug === 0) return 0;
    this.since += dt;
    this.wait -= dt; // through the flight too, so a throw comes every EVERY s
    if (this.out[0] < 0) {
      if (this.wait <= 0) this.launch(w, horde, t.hug, t.fight > 0 ? LOB : 1);
      return 0;
    }
    for (let k = 0; k < LOB; k++) {
      if (this.out[k] < 0) continue;
      this.out[k] += dt;
      this.follow(k, horde);
    }
    if (this.out[0] < FLIGHT) return 0; // a lob's snowballs fly together
    return this.land(w, horde, crumbs, (t.fight > 0 ? FIGHT : POINTS) * t.hug);
  }

  /** Each snowball bursts where it lands; only the grumps they were thrown at flash. */
  private land(w: Wichtel, horde: Horde, crumbs: Crumbs, points: number) {
    this.since = this.landed = 0;
    this.flashes.set(horde.flash);
    let calmed = 0;
    for (let k = 0; k < LOB; k++) {
      if (this.out[k] < 0) continue;
      this.out[k] = -1;
      this.landed++;
      this.at.x = this.x[k];
      this.at.y = this.y[k];
      calmed += calmWithin(horde, crumbs, this.at, BURST * w.far, points);
    }
    for (let i = 0; i < MAX; i++)
      if (this.target.indexOf(i) < 0 && horde.kind[i] !== GENERAL) horde.flash[i] = this.flashes[i]; // a crowd all in white hid its grumps (roast, 2026-12-04)
    return calmed;
  }

  /** Moves landing k onto its grump; once that slot is not grumpy it may refill with another, so it stops following. */
  private follow(k: number, horde: Horde) {
    const i = this.target[k];
    if (i < 0) return;
    if (!horde.grumpy(i)) {
      this.target[k] = -1;
      return;
    }
    this.x[k] = horde.x[i];
    this.y[k] = horde.y[i];
  }

  /** `count` snowballs, each at the next-nearest grump, spares at those again. */
  private launch(w: Wichtel, horde: Horde, tier: number, count: number) {
    let found = 0;
    while (found < count) {
      const i = nearest(w, horde, this.target, found);
      if (i < 0) break;
      this.target[found++] = i;
    }
    if (found === 0) {
      this.wait = RETRY;
      return;
    }
    this.fromX = w.x;
    this.fromY = w.y;
    for (let k = 0; k < count; k++) {
      this.target[k] = this.target[k % found];
      this.x[k] = horde.x[this.target[k]];
      this.y[k] = horde.y[this.target[k]];
      this.out[k] = 0;
    }
    this.wait = EVERY - (tier - 1) * TIER;
  }
}
