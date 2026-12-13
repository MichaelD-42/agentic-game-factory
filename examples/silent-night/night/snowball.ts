import { GENERAL, MAX, type Horde } from "./horde";
import { calmWithin, nearest, type Crumbs } from "./cookies";
import type { Wichtel } from "./walk";

const FIRST = 0.5; // s after the pick to the first throw, so a new gift shows at once
const EVERY = 2; // s between snowballs at tier 1
const TIER = 0.25; // s less per tier
export const FLIGHT = 0.5; // s a snowball arcs to where its grump stood
export const BURST = 28; // px around the landing every grump gets a hug
const POINTS = 6; // grump points a tier the burst takes from each grump in it: at a flat 2, winning Aino made the next nights harder (sim, 2026-12-04)
const RETRY = 0.1; // s to the next look when no grump is in range

/** Aino's snowball hug: lobbed at the nearest grump, it bursts on him and takes grump points off every grump nearby. */
export class Hug {
  out = -1; // s into its flight; -1 while none flies
  fromX = 0; // where it was thrown from
  fromY = 0;
  x = 0; // where it lands: on its grump, followed while it flies
  y = 0;
  private target = -1; // the grump's slot while it is followed; -1 once it was calmed or left
  since = Infinity; // s since the last burst, for drawing it
  private wait = FIRST;
  private readonly flashes = new Float32Array(MAX); // each grump's hit flash before the burst

  step(w: Wichtel, horde: Horde, crumbs: Crumbs, tier: number, dt: number) {
    if (tier === 0) return 0;
    this.since += dt;
    this.wait -= dt; // through the flight too, so a throw comes every EVERY s
    if (this.out < 0) {
      if (this.wait <= 0) this.launch(w, horde, tier);
      return 0;
    }
    this.out += dt;
    this.follow(horde);
    if (this.out < FLIGHT) return 0;
    this.out = -1;
    this.since = 0;
    this.flashes.set(horde.flash);
    const calmed = calmWithin(horde, crumbs, this, BURST * w.far, POINTS * tier);
    for (let i = 0; i < MAX; i++)
      if (i !== this.target && horde.kind[i] !== GENERAL) horde.flash[i] = this.flashes[i]; // a crowd all in white hid its grumps (roast, 2026-12-04)
    return calmed;
  }

  /** Moves the landing onto its grump; once that slot is not grumpy it may refill with another, so it stops following. */
  private follow(horde: Horde) {
    if (this.target < 0) return;
    if (!horde.grumpy(this.target)) {
      this.target = -1;
      return;
    }
    this.x = horde.x[this.target];
    this.y = horde.y[this.target];
  }

  private launch(w: Wichtel, horde: Horde, tier: number) {
    const i = nearest(w, horde);
    if (i < 0) {
      this.wait = RETRY;
      return;
    }
    this.fromX = w.x;
    this.fromY = w.y;
    this.target = i;
    this.x = horde.x[i];
    this.y = horde.y[i];
    this.out = 0;
    this.wait = EVERY - (tier - 1) * TIER;
  }
}
