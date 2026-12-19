import type { Horde } from "./horde";
import { calmBy, nearest, type Crumbs } from "./cookies";
import type { Wichtel } from "./walk";
import type { Tiers } from "./gifts";

const FIRST = 0.5; // s after the pick to the first toy, so a new gift shows at once
const EVERY = 3; // s between toys
const WALK = 80; // px/s a toy soldier walks
const LIFE = 2.5; // s a toy walks before it winds down where it stands
const SIZE = 3; // px: its body for reaching a grump
const POINTS = 20; // grump points a tier its pop takes off the grump it reaches

export const PARADE = 3; // toys a Toy parade sends at once
const MARCH = 14; // grump points a tier each toy of a Toy parade takes: at 20, three toys calmed 3x the toy, past the 1.5x to 2.5x evolution bar (2026-12-13)

/** Tähti's wind-up toy: a toy soldier leaves the Wichtel, walks to the nearest grump and pops on it; the Toy parade sends
 * three at once, each for its own grump, nearest first. */
export class Toy {
  readonly out = new Float64Array(PARADE).fill(-1); // s each has walked; -1 while it does not walk
  readonly x = new Float64Array(PARADE);
  readonly y = new Float64Array(PARADE);
  readonly since = new Float64Array(PARADE).fill(Infinity); // s since each one's last pop, for its burst
  private readonly target = new Int16Array(PARADE).fill(-1); // the grump each walks to
  private readonly at = { x: 0, y: 0 }; // a toy's spot, made once so a retarget allocates nothing
  private wait = FIRST;

  step(w: Wichtel, horde: Horde, crumbs: Crumbs, t: Tiers, dt: number) {
    for (let k = 0; k < PARADE; k++) this.since[k] += dt;
    if (t.toy === 0) return 0;
    this.wait -= dt; // through the walk too, so they leave every EVERY s
    if (this.wait <= 0 && !this.walking()) this.launch(w, horde, t.parade > 0 ? PARADE : 1); // one leaving at a time
    let calmed = 0;
    for (let k = 0; k < PARADE; k++) {
      if (this.out[k] < 0) continue;
      this.out[k] += dt;
      if (!horde.grumpy(this.target[k])) this.retarget(k, horde); // calmed on the way: the next one within cookie range of it
      if (this.out[k] >= LIFE * w.far || this.target[k] < 0) {
        this.out[k] = -1;
        continue;
      }
      calmed += this.walk(k, horde, crumbs, (t.parade > 0 ? MARCH : POINTS) * t.toy, WALK * dt);
    }
    return calmed;
  }

  /** Toy k walks `stride` px at its grump and pops on reaching it. */
  private walk(k: number, horde: Horde, crumbs: Crumbs, points: number, stride: number) {
    const i = this.target[k];
    const dx = horde.x[i] - this.x[k];
    const dy = horde.y[i] - this.y[k];
    const d = Math.hypot(dx, dy);
    const reach = SIZE + horde.radius(i);
    if (d > reach) {
      const step = Math.min(stride, d - reach);
      this.x[k] += (dx / d) * step;
      this.y[k] += (dy / d) * step;
      if (d - step > reach) return 0;
    }
    this.out[k] = -1;
    this.since[k] = 0;
    return calmBy(horde, crumbs, i, points);
  }

  /** Whether any toy still walks: a loop, so the step allocates nothing. */
  private walking() {
    for (let k = 0; k < PARADE; k++) if (this.out[k] >= 0) return true;
    return false;
  }

  private retarget(k: number, horde: Horde) {
    this.at.x = this.x[k];
    this.at.y = this.y[k];
    this.target[k] = nearest(this.at, horde);
  }

  /** `count` toys leave him, each for the next-nearest grump within cookie range, a dizzy boss first, spares for those again;
   * with none about they wait for the next time. */
  private launch(w: Wichtel, horde: Horde, count: number) {
    this.wait = Math.max(0, this.wait) + EVERY;
    let found = 0;
    while (found < count) {
      const i = nearest(w, horde, this.target, found);
      if (i < 0) break;
      this.target[found++] = i;
    }
    for (let k = 0; k < count && found > 0; k++) {
      this.target[k] = this.target[k % found];
      this.x[k] = w.x;
      this.y[k] = w.y;
      this.out[k] = 0;
    }
  }
}
