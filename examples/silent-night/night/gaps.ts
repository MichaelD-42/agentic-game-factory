// Where the balance sim's players expect each grump to be: test code only.
import { CROUCH, DASH, airLeft, aloft, dashLeft } from "./acts";
import { ROLL, ROLLS, lined, rolled } from "./apples";
import { CHARGE } from "./general";
import {
  APPLE,
  CAROLER,
  CHARGER,
  DRUMMER,
  ICER,
  JACK,
  JUMPER,
  LEAD,
  NUTCRACKER,
  POP,
  PUFF,
  PUSH,
  ROLLER,
  SHOOTER,
  SMOKER,
  SPEED,
  SPRUNG,
  STOP,
  THROW,
  type Horde,
} from "./horde";
import type { Night } from "./night";
import { trains } from "./visitors";

export const SIGHT = 180; // px within which he heeds a grump
const HALTS: Record<number, number> = {
  [CAROLER]: STOP,
  [SHOOTER]: POP,
  [ICER]: THROW,
  [ROLLER]: PUSH,
  [DRUMMER]: LEAD,
  [SMOKER]: PUFF,
  [JACK]: Infinity,
}; // px from him each kind stands

/** px from (px, py) to where grump i will be in t s; for the General, to the line he charges along. */
export function gapTo(
  { wichtel: w, horde, general: g, place }: Night,
  i: number,
  px: number,
  py: number,
  t: number,
) {
  const x = horde.x[i];
  const y = horde.y[i];
  if (i === g.slot) {
    const along = Math.max(
      0,
      Math.min(g.dash * (g.state === "charge" ? g.time : CHARGE), (px - x) * g.aimX + (py - y) * g.aimY),
    );
    return Math.hypot(px - x - g.aimX * along, py - y - g.aimY * along);
  }
  if (acting(horde, i)) return actGap(horde, i, [px, py], t);
  const [vx, vy] = heading(w, horde, i);
  const springs = horde.kind[i] === JACK ? SPRUNG - horde.radius(i) : 0; // he may come out any moment
  return Math.hypot(px - x - (vx + place.belt(x, y)) * t, py - y - vy * t) - springs; // a belt carries it on
}

/** px/s slot i walks at: a soldier and a train along their line, the rest at the Wichtel. */
function heading(w: Night["wichtel"], horde: Horde, i: number) {
  const soldier = horde.kind[i] === NUTCRACKER || trains(horde.kind[i]);
  const still = horde.kind[i] === NUTCRACKER && horde.turning(i) ? 0 : 1; // a wind-up soldier stands while its key turns
  const dx = w.x - horde.x[i];
  const dy = w.y - horde.y[i];
  const d = Math.hypot(dx, dy) || 1;
  const walks = d <= (HALTS[horde.kind[i]] ?? 0) ? 0 : SPEED / d; // at its stop it sings, throws or fires where it stands
  return soldier ? [horde.vx[i] * still, horde.vy[i] * still] : [dx * walks, dy * walks];
}

/** Whether slot i is a jumper, or a charger or an apple past walking in. */
export function acting({ kind, act }: Horde, i: number) {
  return kind[i] === JUMPER || ((kind[i] === CHARGER || kind[i] === APPLE) && act[i] > 0);
}

/** As gapTo, for a jumper, a gap too wide to heed while it is in the air, and for a charger to the line of its dash. */
function actGap({ kind, act, x, y, vx, vy }: Horde, i: number, [px, py]: [number, number], t: number) {
  const left = kind[i] === JUMPER ? airLeft(act[i]) : dashLeft(act[i]);
  if (kind[i] === APPLE) {
    const on = onLine({ x, y, vx, vy, act }, i, px, py);
    return Math.hypot(px - x[i] - vx[i] * on, py - y[i] - vy[i] * on);
  }
  if (kind[i] === JUMPER) {
    if (aloft(act[i] + t)) return SIGHT;
    const on = act[i] + t < CROUCH ? 0 : left; // crouching still, or landed
    return Math.hypot(px - x[i] - vx[i] * on, py - y[i] - vy[i] * on);
  }
  const ux = vx[i] / DASH;
  const uy = vy[i] / DASH;
  const along = Math.max(0, Math.min(left * DASH, (px - x[i]) * ux + (py - y[i]) * uy));
  return Math.hypot(px - x[i] - ux * along, py - y[i] - uy * along);
}

/** s along its line, back where negative, apple i passes nearest (px, py) before it has rolled back; 0 once it lies. */
export function onLine(
  { x, y, vx, vy, act }: Pick<Horde, "x" | "y" | "vx" | "vy" | "act">,
  i: number,
  px: number,
  py: number,
) {
  if (!lined(act[i])) return 0;
  const s = ((px - x[i]) * vx[i] + (py - y[i]) * vy[i]) / (ROLLS * ROLLS);
  const behind = rolled(act[i]);
  return Math.max(-behind, Math.min(ROLL - behind, s));
}
