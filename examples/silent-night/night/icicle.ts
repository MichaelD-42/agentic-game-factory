import { MAX, type Horde } from "./horde";
import { RANGE, calmBy, type Crumbs } from "./cookies";
import type { Wichtel } from "./walk";
import type { Tiers } from "./gifts";

const FIRST = 0.5; // s after the pick to the first icicle, so a new gift shows at once
const EVERY = 1.2; // s between icicles
const SPEED = 265; // px/s it flies
export const FLIGHT = 0.8; // s it flies: 212 px, past the screen's middle
const SIZE = 5; // px: its body for hits, about as thick as it is drawn
const CONE = 0; // it bends to the nearest grump ahead, up to 90° either side of the way he walks
const POINTS = 8; // grump points a tier it takes from each grump it passes, once a flight

export const VOLLEY = 3; // icicles a Blizzard throw sends
const FAN = 0.17; // rad between a Blizzard's icicles

/** Lumi's icicle: leaves the Wichtel the way he walks, bent at the nearest grump ahead, through every grump on its line; the
 * Blizzard sends a fan of three. */
export class Icicle {
  readonly out = new Float64Array(VOLLEY).fill(-1); // s into each one's flight; -1 while it is not flying
  readonly x = new Float64Array(VOLLEY);
  readonly y = new Float64Array(VOLLEY);
  readonly dx = new Float64Array(VOLLEY).fill(1); // the way each flies
  readonly dy = new Float64Array(VOLLEY);
  private wait = FIRST;
  private readonly hit = new Uint8Array(MAX * VOLLEY); // grumps each flight already passed

  step(w: Wichtel, horde: Horde, crumbs: Crumbs, t: Tiers, dt: number) {
    if (t.icicle === 0) return 0;
    this.wait -= dt; // through the flight too, so one flies every EVERY s
    if (this.wait <= 0) this.launch(w, horde, t.blizzard > 0 ? VOLLEY : 1);
    let calmed = 0;
    for (let k = 0; k < VOLLEY; k++) {
      if (this.out[k] < 0) continue;
      this.out[k] += dt;
      if (this.out[k] >= FLIGHT * w.far) {
        this.out[k] = -1;
        continue;
      }
      this.x[k] += this.dx[k] * SPEED * dt;
      this.y[k] += this.dy[k] * SPEED * dt;
      calmed += this.pass(k, horde, crumbs, POINTS * t.icicle);
    }
    return calmed;
  }

  /** Icicle k calms each grump it reaches, once a flight. */
  private pass(k: number, horde: Horde, crumbs: Crumbs, points: number) {
    let calmed = 0;
    for (let i = 0; i < MAX; i++) {
      const h = k * MAX + i;
      if (!horde.grumpy(i)) {
        this.hit[h] = 0; // a slot freed and refilled mid-flight holds a new grump
        continue;
      }
      if (this.hit[h] || Math.hypot(horde.x[i] - this.x[k], horde.y[i] - this.y[k]) >= SIZE + horde.radius(i))
        continue;
      this.hit[h] = 1;
      calmed += calmBy(horde, crumbs, i, points);
    }
    return calmed;
  }

  /** It leaves him the way he walks, or the way he faces while he stands, at the nearest grump ahead within CONE if any; the
   * fan's others turned FAN either side. */
  private launch(w: Wichtel, horde: Horde, count: number) {
    const v = Math.hypot(w.vx, w.vy);
    const wx = v > 0 ? w.vx / v : w.facing;
    const wy = v > 0 ? w.vy / v : 0;
    let ax = wx;
    let ay = wy;
    let near = RANGE;
    for (let i = 0; i < MAX; i++) {
      if (!horde.grumpy(i)) continue;
      const gx = horde.x[i] - w.x;
      const gy = horde.y[i] - w.y;
      const d = Math.hypot(gx, gy);
      if (d >= near || gx * wx + gy * wy < d * CONE) continue;
      near = d;
      ax = gx / d;
      ay = gy / d;
    }
    for (let k = 0; k < count; k++) {
      const turn = k === 0 ? 0 : k === 1 ? FAN : -FAN;
      this.dx[k] = ax * Math.cos(turn) - ay * Math.sin(turn);
      this.dy[k] = ax * Math.sin(turn) + ay * Math.cos(turn);
      this.x[k] = w.x;
      this.y[k] = w.y;
      this.out[k] = 0;
      this.hit.fill(0, k * MAX, (k + 1) * MAX);
    }
    this.wait += EVERY;
  }
}
