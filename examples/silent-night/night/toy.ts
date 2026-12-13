import type { Horde } from "./horde";
import { calmBy, nearest, type Crumbs } from "./cookies";
import type { Wichtel } from "./walk";

const FIRST = 0.5; // s after the pick to the first toy, so a new gift shows at once
const EVERY = 3; // s between toys
const WALK = 80; // px/s a toy soldier walks
const LIFE = 2.5; // s a toy walks before it winds down where it stands
const SIZE = 3; // px: its body for reaching a grump
const POINTS = 20; // grump points a tier its pop takes off the grump it reaches

/** Tähti's wind-up toy: a toy soldier leaves the Wichtel, walks to the nearest grump and pops on it. */
export class Toy {
  out = -1; // s it has walked; -1 while none walks
  x = 0;
  y = 0;
  since = Infinity; // s since the last pop, for its burst
  private target = -1; // the grump it walks to
  private wait = FIRST;

  step(w: Wichtel, horde: Horde, crumbs: Crumbs, tier: number, dt: number) {
    this.since += dt;
    if (tier === 0) return 0;
    this.wait -= dt; // through the walk too, so one leaves every EVERY s
    if (this.wait <= 0 && this.out < 0) this.launch(w, horde); // one walks at a time
    if (this.out < 0) return 0;
    this.out += dt;
    if (!horde.grumpy(this.target)) this.target = nearest(this, horde); // calmed on the way: the next one within cookie range of it
    if (this.out >= LIFE * w.far || this.target < 0) {
      this.out = -1;
      return 0;
    }
    const dx = horde.x[this.target] - this.x;
    const dy = horde.y[this.target] - this.y;
    const d = Math.hypot(dx, dy);
    const reach = SIZE + horde.radius(this.target);
    if (d > reach) {
      const stride = Math.min(WALK * dt, d - reach);
      this.x += (dx / d) * stride;
      this.y += (dy / d) * stride;
      if (d - stride > reach) return 0;
    }
    this.out = -1;
    this.since = 0;
    return calmBy(horde, crumbs, this.target, POINTS * tier);
  }

  /** A toy leaves him for the nearest grump within cookie range, a dizzy boss first; with none about it waits for the next one. */
  private launch(w: Wichtel, horde: Horde) {
    this.wait = Math.max(0, this.wait) + EVERY;
    this.target = nearest(w, horde);
    if (this.target < 0) return;
    this.x = w.x;
    this.y = w.y;
    this.out = 0;
  }
}
