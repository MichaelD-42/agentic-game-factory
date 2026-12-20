import { MAX, type Horde } from "./horde";
import { TOP, type Tiers } from "./gifts";
import { calmBy, calmQuietly, nearest, type Crumbs } from "./cookies";
import type { Wichtel } from "./walk";

const FIRST = 0.5; // s after the pick to the first gallop, so a new gift shows at once
export const EVERY = 6; // s between gallops at tier 1
export const FASTEST = 2.8; // s between gallops at tier 5: at 2.5 he slept 7 of 20 full-Workshop nights, at 3.4 tier 2 rose just 10 %
const SPEED = 480; // px/s: across the 480 px view in a second
const SIZE = 8; // px: half the reindeer's height, its body for hits
export const ABREAST = 40; // px between the Reindeer herd's lines: with SIDE at 18, 20 px calmed 3.2x the Reindeer on a still crowd, past the 2.5x bar
const POINTS = 36; // grump points it takes from each grump in its path, once a gallop
const SIDE = 18; // grump points each of a herd's two others takes from a grump the first one's line misses: the herd calms 2.0x the Reindeer on a still crowd, 1.8x round a walking player

/** Reindeer: every 6 s at tier 1, more often each tier, one gallops across the whole view in a line, calming every grump in its path;
 * the Reindeer herd gallops three abreast. */
export class Reindeer {
  runs = 0; // gallops this night
  out = -1; // s into its gallop; -1 while none runs
  x = 0;
  y = 0;
  way = 1; // 1 galloping right, -1 left
  side = 0; // 1 while a herd gallops, its others ABREAST above and below this line
  private to = 0; // x it gallops to, just past the view's far side
  private wait = FIRST;
  private readonly hit = new Uint8Array(MAX); // grumps this gallop already passed

  private readonly ring: number; // px from the Wichtel to just past the view's edge, as the Humbugs' ring

  constructor(ring: number) {
    this.ring = ring;
  }

  step(w: Wichtel, horde: Horde, crumbs: Crumbs, t: Tiers, dt: number) {
    if (t.reindeer === 0) return 0;
    this.wait -= dt;
    if (this.wait <= 0) this.launch(w, horde, t);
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
      const near = SIZE * w.far + horde.radius(i);
      if (this.hit[i] || this.apart(i, horde) >= near) continue;
      this.hit[i] = 1;
      calmed +=
        Math.abs(horde.y[i] - this.y) < near
          ? calmBy(horde, crumbs, i, POINTS)
          : calmQuietly(horde, crumbs, i, SIDE); // three lines of white hid the crowd
    }
    return calmed;
  }

  /** px from grump i to the nearest reindeer of the gallop. */
  private apart(i: number, horde: Horde) {
    const dx = horde.x[i] - this.x;
    const dy = Math.abs(horde.y[i] - this.y);
    return Math.hypot(dx, this.side > 0 ? Math.min(dy, Math.abs(dy - ABREAST)) : dy);
  }

  /** From one side of the view to the other, along the nearest grump's line, else his own; each the other way to the last; a
   * herd's two others ABREAST either side of it. */
  private launch(w: Wichtel, horde: Horde, t: Tiers) {
    this.side = t.herd;
    const i = nearest(w, horde);
    this.wait += EVERY - ((EVERY - FASTEST) * (t.reindeer - 1)) / (TOP - 1);
    this.way = -this.way;
    this.y = i < 0 ? w.y : horde.y[i];
    this.x = w.x - this.way * this.ring;
    this.to = w.x + this.way * this.ring;
    this.out = 0;
    this.runs++;
    this.hit.fill(0);
  }
}
