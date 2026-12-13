import { MAX, type Horde } from "./horde";
import { TOP } from "./gifts";
import { calmBy, nearest, type Crumbs } from "./cookies";
import type { Wichtel } from "./walk";

const FIRST = 0.5; // s after the pick to the first gallop, so a new gift shows at once
export const EVERY = 6; // s between gallops at tier 1
export const FASTEST = 2.8; // s between gallops at tier 5: at 2.5 he slept 7 of 20 full-Workshop nights, at 3.4 tier 2 rose just 10 %
const SPEED = 480; // px/s: across the 480 px view in a second
const SIZE = 8; // px: half the reindeer's height, its body for hits
const POINTS = 36; // grump points it takes from each grump in its path, once a gallop: the toughest Humbug's 4 + 32

/** Reindeer: every 6 s at tier 1, more often each tier, one gallops across the whole view in a line, calming every grump in its path. */
export class Reindeer {
  runs = 0; // gallops this night
  out = -1; // s into its gallop; -1 while none runs
  x = 0;
  y = 0;
  way = 1; // 1 galloping right, -1 left
  private to = 0; // x it gallops to, just past the view's far side
  private wait = FIRST;
  private readonly hit = new Uint8Array(MAX); // grumps this gallop already passed

  private readonly ring: number; // px from the Wichtel to just past the view's edge, as the Humbugs' ring

  constructor(ring: number) {
    this.ring = ring;
  }

  step(w: Wichtel, horde: Horde, crumbs: Crumbs, tier: number, dt: number) {
    if (tier === 0) return 0;
    this.wait -= dt;
    if (this.wait <= 0) this.launch(w, horde, tier);
    if (this.out < 0) return 0;
    this.out += dt;
    this.x += this.way * SPEED * dt;
    if ((this.x - this.to) * this.way >= 0) {
      this.out = -1;
      return 0;
    }
    let calmed = 0;
    for (let i = 0; i < MAX; i++) {
      if (!horde.grumpy(i)) {
        this.hit[i] = 0; // a slot freed and refilled mid-gallop holds a new grump
        continue;
      }
      if (
        this.hit[i] ||
        Math.hypot(horde.x[i] - this.x, horde.y[i] - this.y) >= SIZE * w.far + horde.radius(i)
      )
        continue;
      this.hit[i] = 1;
      calmed += calmBy(horde, crumbs, i, POINTS);
    }
    return calmed;
  }

  /** From one side of the view to the other, along the nearest grump's line, else his own; each the other way to the last. */
  private launch(w: Wichtel, horde: Horde, tier: number) {
    const i = nearest(w, horde);
    this.wait += EVERY - ((EVERY - FASTEST) * (tier - 1)) / (TOP - 1);
    this.way = -this.way;
    this.y = i < 0 ? w.y : horde.y[i];
    this.x = w.x - this.way * this.ring;
    this.to = w.x + this.way * this.ring;
    this.out = 0;
    this.runs++;
    this.hit.fill(0);
  }
}
