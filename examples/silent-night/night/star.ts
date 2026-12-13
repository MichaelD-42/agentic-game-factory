import { MAX, type Horde } from "./horde";
import { calmBy, type Crumbs } from "./cookies";
import type { Wichtel } from "./walk";
import type { Tiers } from "./gifts";

const TURN = (Math.PI * 2) / 4; // rad/s the beam sweeps: once round him in 4 s
export const LENGTH = 100; // px the beam reaches from him
export const LONGER = 1.25; // the Northern star's beams, times the star's
const POINTS = 3; // grump points a tier the beam takes from each grump it crosses: once round a crowd, within 25 % of the other gifts

/** The angle from `from` to `to`, turning the way the beam does, in [0, 2π). */
function ahead(from: number, to: number) {
  return (((to - from) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
}

/** The Christmas star: a beam from above sweeps slowly round the Wichtel, calming each grump it crosses; the Northern star
 * sweeps two longer ones, opposite each other. */
export class Star {
  angle = 0; // rad: where the beam points from him, 0 to the right, turning clockwise on screen

  step(w: Wichtel, horde: Horde, crumbs: Crumbs, t: Tiers, dt: number) {
    if (t.star === 0) return 0;
    const from = this.angle;
    const swept = TURN * dt;
    this.angle = (this.angle + swept) % (Math.PI * 2);
    const north = t.northstar > 0;
    const length = LENGTH * w.far * (north ? LONGER : 1);
    let calmed = 0;
    for (let i = 0; i < MAX; i++) {
      if (!horde.grumpy(i)) continue;
      const dx = horde.x[i] - w.x;
      const dy = horde.y[i] - w.y;
      if (Math.hypot(dx, dy) >= length + horde.radius(i)) continue;
      const at = ahead(from, Math.atan2(dy, dx));
      if (at >= swept && !(north && ahead(Math.PI, at) < swept)) continue; // a beam crossed it this step
      calmed += calmBy(horde, crumbs, i, POINTS * t.star);
    }
    return calmed;
  }
}
