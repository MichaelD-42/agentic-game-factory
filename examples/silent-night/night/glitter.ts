import { MAX, type Horde } from "./horde";
import { calmBy, nearest, type Crumbs } from "./cookies";
import type { Wichtel } from "./walk";

const PULSE = 0.5; // s between the aura's sparkles landing
const AURA = 28; // px the aura reaches at tier 1
const AURA_TIER = 8; // px more per tier
const CANE_FIRST = 0.5; // s after the pick to the first throw, so a new gift shows at once
const CANE_EVERY = 2.6; // s between canes at tier 1
const CANE_TIER = 0.3; // s less per tier
const FLIGHT = 1.2; // s out and back
const REACH = 100; // px the cane flies out
const CANE_SIZE = 4; // px: the cane's body for hits
const CANE_POINTS = 2; // grump points a cane takes from each Humbug it passes, once a flight

/** The aura's reach at a tier. */
export function auraReach(tier: number) {
  return AURA + (tier - 1) * AURA_TIER;
}

/** Glitter around the Wichtel: every pulse, one grump point off each grumpy Humbug within reach. */
export class Aura {
  wait = PULSE;

  step(w: Wichtel, horde: Horde, crumbs: Crumbs, tier: number, dt: number) {
    if (tier === 0) return 0;
    this.wait -= dt;
    if (this.wait > 0) return 0;
    this.wait += PULSE;
    const reach = auraReach(tier);
    let calmed = 0;
    for (let i = 0; i < MAX; i++) {
      if (horde.grumpy(i) && Math.hypot(horde.x[i] - w.x, horde.y[i] - w.y) < reach + horde.radius(i))
        calmed += calmBy(horde, crumbs, i, 1);
    }
    return calmed;
  }
}

/** One candy cane: flies out at the nearest grump (or the way he faces) and back to him, taking points off each it passes. */
export class Cane {
  out = -1; // s into its flight; -1 while it is home
  x = 0;
  y = 0;
  private dx = 1;
  private dy = 0;
  private wait = CANE_FIRST;
  private readonly hit = new Uint8Array(MAX); // Humbugs this flight already passed

  step(w: Wichtel, horde: Horde, crumbs: Crumbs, tier: number, dt: number) {
    if (tier === 0) return 0;
    if (this.out < 0) {
      this.wait -= dt;
      if (this.wait <= 0) this.launch(w, horde);
      return 0;
    }
    this.out += dt;
    if (this.out >= FLIGHT) {
      this.out = -1;
      this.wait = CANE_EVERY - (tier - 1) * CANE_TIER;
      return 0;
    }
    const along = Math.sin((Math.PI * this.out) / FLIGHT) * REACH; // out and back, slowing at the turn
    this.x = w.x + this.dx * along;
    this.y = w.y + this.dy * along;
    let calmed = 0;
    for (let i = 0; i < MAX; i++) {
      if (!horde.grumpy(i)) {
        this.hit[i] = 0; // a slot freed and refilled mid-flight holds a new grump
        continue;
      }
      if (this.hit[i]) continue;
      if (Math.hypot(horde.x[i] - this.x, horde.y[i] - this.y) >= CANE_SIZE + horde.radius(i)) continue;
      this.hit[i] = 1;
      calmed += calmBy(horde, crumbs, i, CANE_POINTS);
    }
    return calmed;
  }

  private launch(w: Wichtel, horde: Horde) {
    const i = nearest(w, horde);
    const d = i < 0 ? 0 : Math.hypot(horde.x[i] - w.x, horde.y[i] - w.y);
    this.dx = d > 0 ? (horde.x[i] - w.x) / d : w.facing;
    this.dy = d > 0 ? (horde.y[i] - w.y) / d : 0;
    this.out = 0;
    this.x = w.x;
    this.y = w.y;
    this.hit.fill(0);
  }
}
