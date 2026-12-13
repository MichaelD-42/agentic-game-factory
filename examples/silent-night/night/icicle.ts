import { MAX, type Horde } from "./horde";
import { RANGE, calmBy, type Crumbs } from "./cookies";
import type { Wichtel } from "./walk";

const FIRST = 0.5; // s after the pick to the first icicle, so a new gift shows at once
const EVERY = 1.2; // s between icicles
const SPEED = 240; // px/s it flies
export const FLIGHT = 0.8; // s it flies: 192 px, past the screen's middle
const SIZE = 3; // px: its body for hits
const CONE = 0; // it bends to the nearest grump ahead, up to 90° either side of the way he walks
const POINTS = 8; // grump points a tier it takes from each grump it passes, once a flight

/** Lumi's icicle: leaves the Wichtel the way he walks, bent at the nearest grump ahead, through every grump on its line. */
export class Icicle {
  out = -1; // s into its flight; -1 while none flies
  x = 0;
  y = 0;
  dx = 1; // the way it flies
  dy = 0;
  private wait = FIRST;
  private readonly hit = new Uint8Array(MAX); // grumps this flight already passed

  step(w: Wichtel, horde: Horde, crumbs: Crumbs, tier: number, dt: number) {
    if (tier === 0) return 0;
    this.wait -= dt; // through the flight too, so one flies every EVERY s
    if (this.wait <= 0) this.launch(w, horde);
    if (this.out < 0) return 0;
    this.out += dt;
    if (this.out >= FLIGHT * w.far) {
      this.out = -1;
      return 0;
    }
    this.x += this.dx * SPEED * dt;
    this.y += this.dy * SPEED * dt;
    let calmed = 0;
    for (let i = 0; i < MAX; i++) {
      if (!horde.grumpy(i)) {
        this.hit[i] = 0; // a slot freed and refilled mid-flight holds a new grump
        continue;
      }
      if (this.hit[i] || Math.hypot(horde.x[i] - this.x, horde.y[i] - this.y) >= SIZE + horde.radius(i))
        continue;
      this.hit[i] = 1;
      calmed += calmBy(horde, crumbs, i, POINTS * tier);
    }
    return calmed;
  }

  /** It leaves him the way he walks, or the way he faces while he stands, at the nearest grump ahead within CONE if any. */
  private launch(w: Wichtel, horde: Horde) {
    const v = Math.hypot(w.vx, w.vy);
    const wx = v > 0 ? w.vx / v : w.facing;
    const wy = v > 0 ? w.vy / v : 0;
    this.dx = wx;
    this.dy = wy;
    let near = RANGE;
    for (let i = 0; i < MAX; i++) {
      if (!horde.grumpy(i)) continue;
      const ax = horde.x[i] - w.x;
      const ay = horde.y[i] - w.y;
      const d = Math.hypot(ax, ay);
      if (d >= near || ax * wx + ay * wy < d * CONE) continue;
      near = d;
      this.dx = ax / d;
      this.dy = ay / d;
    }
    this.x = w.x;
    this.y = w.y;
    this.out = 0;
    this.wait += EVERY;
    this.hit.fill(0);
  }
}
