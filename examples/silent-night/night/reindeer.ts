import { MAX, type Horde } from "./horde";
import { calmBy, nearest, type Crumbs } from "./cookies";
import type { Wichtel } from "./walk";

const FIRST = 0.5; // s after the pick to the first gallop, so a new gift shows at once
const EVERY = 6; // s between gallops
const SPEED = 480; // px/s: across the 480 px view in a second
const SIZE = 8; // px: half the reindeer's height, its body for hits
const POINTS = 36; // grump points a tier it takes from each grump in its path, once a gallop: at tier 1 the toughest Humbug's 4 + 32

/** Reindeer: every 6 s one gallops across the whole view in a line, calming every grump in its path. */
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
    if (this.wait <= 0) this.launch(w, horde);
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
      calmed += calmBy(horde, crumbs, i, POINTS * tier);
    }
    return calmed;
  }

  /** From one side of the view to the other, along the nearest grump's line, else his own; each the other way to the last. */
  private launch(w: Wichtel, horde: Horde) {
    const i = nearest(w, horde);
    this.wait += EVERY;
    this.way = -this.way;
    this.y = i < 0 ? w.y : horde.y[i];
    this.x = w.x - this.way * this.ring;
    this.to = w.x + this.way * this.ring;
    this.out = 0;
    this.runs++;
    this.hit.fill(0);
  }
}
