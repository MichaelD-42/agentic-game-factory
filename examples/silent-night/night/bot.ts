// The balance sim's players, test code only: one stands still, one only dodges, and the skilled one sees grumps coming, walks round song rings, delivers, collects crumbs and fights the General.
import { CHARGE, type Notes } from "./general";
import type { Lobs } from "./lobs";
import { NOTE_SIZE } from "./choirmaster";
import type { Upgrade } from "./gifts";
import {
  CAROLER,
  CHARGER,
  ICER,
  JUMPER,
  MAX,
  NUTCRACKER,
  POP,
  SHOOTER,
  SPEED,
  STOP,
  THROW,
  type Horde,
} from "./horde";
import { CROUCH, DASH, airLeft, aloft, dashLeft } from "./acts";
import { CORK } from "./poppers";
import { pace } from "./carolers";
import { BODY } from "./bump";
import { pick, stepNight, type Night } from "./night";
import { SLIDE, SPEED as WALK } from "./walk";

const STEP = 1 / 60;
const REACT = 15; // steps between decisions: 0.25 s, a person's reaction
const EASE = REACT * STEP; // s: he slows to land on a goal within one decision
const AHEAD = [0.15, 0.35, 0.6, 0.9]; // s ahead he checks for a bump
const SIGHT = 180; // px within which he heeds a grump
const SEES = 220; // px within which he heads for the sauna
const CIRCLE = 90; // px he keeps from the General, near enough to draw the charge
const WAYS = Array.from({ length: 16 }, (_, i) => [Math.cos((i * Math.PI) / 8), Math.sin((i * Math.PI) / 8)]);

const REACH = 90; // px within which the dodging bot heeds a grump
const SHADOW = 30; // px within which it heeds a snowball's landing shadow

const HALTS: Record<number, number> = { [CAROLER]: STOP, [SHOOTER]: POP, [ICER]: THROW }; // px from him each kind stands

export type Bot = (n: Night) => [number, number];

/** Plays `n` to `end` s, sleep or a win, taking the first card offered from `wants`, else the first card. */
export function play(n: Night, bot: Bot, end: number, wants: readonly Upgrade[] = []) {
  while (n.clock < end && !n.asleep && !n.won) {
    n.finds.prizes.length = 0; // seen
    if (n.offer.length > 0)
      pick(
        n,
        Math.max(
          0,
          n.offer.findIndex((u) => wants.includes(u)),
        ),
      );
    const [mx, my] = bot(n);
    stepNight(n, mx, my, STEP);
  }
  return n;
}

/** Never moves. */
export const still: Bot = () => [0, 0];

/** Walks away from every grumpy slot within REACH and every snowball shadow within SHADOW, each weighted by inverse squared
 * distance; stands when none is near. */
export const dodge: Bot = ({ wichtel: w, horde, throwers, icers, poppers, general }) => {
  let mx = 0;
  let my = 0;
  const away = (x: number, y: number, reach: number) => {
    const dx = w.x - x;
    const dy = w.y - y;
    const d2 = dx * dx + dy * dy || 1;
    if (d2 > reach * reach) return;
    mx += dx / d2;
    my += dy / d2;
  };
  for (let i = 0; i < MAX; i++) if (horde.grumpy(i)) away(horde.x[i], horde.y[i], REACH);
  warned(horde, w, away);
  const { x, y, life } = poppers.corks;
  for (let k = 0; k < life.length; k++) if (life[k] > 0) away(x[k], y[k], SHADOW);
  for (const { land, toX, toY } of [throwers.lobs, icers.lobs, general.lobs])
    for (let k = 0; k < land.length; k++) if (land[k] > 0) away(toX[k], toY[k], SHADOW);
  const len = Math.hypot(mx, my) || 1; // full speed: walk() clamps input down, never up
  return [mx / len, my / len];
};

/** Heeds every jumper's landing ring and every charger's line. */
function warned(horde: Horde, w: Night["wichtel"], away: (x: number, y: number, reach: number) => void) {
  for (let i = 0; i < MAX; i++) {
    if (!horde.grumpy(i) || !acting(horde, i)) continue;
    const at = horde.kind[i] === JUMPER ? airLeft(horde.act[i]) : nearest(horde, i, w);
    if (at > 0) away(horde.x[i] + horde.vx[i] * at, horde.y[i] + horde.vy[i] * at, SHADOW);
  }
}

/** s into its dash charger i passes nearest the Wichtel; 0 if it does not come nearer. */
function nearest({ x, y, vx, vy, act }: Horde, i: number, w: { x: number; y: number }) {
  const s = ((w.x - x[i]) * vx[i] + (w.y - y[i]) * vy[i]) / (DASH * DASH);
  return Math.max(0, Math.min(dashLeft(act[i]), s));
}

/** A skilled player for one night: every REACT steps he takes the way that best trades danger against his goal. */
export function skilled(): Bot {
  let step = 0;
  let way: [number, number] = [0, 0];
  return (n) => {
    if (step++ % REACT === 0) way = decide(n);
    return way;
  };
}

function decide(n: Night): [number, number] {
  const [gx, gy] = goal(n);
  const dx = gx - n.wichtel.x;
  const dy = gy - n.wichtel.y;
  const far = Math.hypot(dx, dy) || 1;
  let best = -danger(n, 0, 0); // standing still
  let way: [number, number] = [0, 0];
  for (const [ux, uy] of WAYS) {
    const towards = (ux * dx + uy * dy) / far;
    const stride = Math.min(WALK / n.speed, towards > 0.9 ? far / (n.speed * EASE) : 1); // boots or not, he steps no faster than he can steer
    const mx = ux * stride;
    const my = uy * stride;
    const [ex, ey] = ahead(n, mx, my, EASE);
    const left = Math.hypot(dx - ex, dy - ey);
    const score = far - left - danger(n, mx, my);
    if (score <= best) continue;
    best = score;
    way = [mx, my];
  }
  return way;
}

/** Where he wants to be: in a sauna he sees and needs, circling the General, at a sack or a great bell, at the lit hut's errand, else at the nearest crumb. */
function goal(n: Night): [number, number] {
  const { wichtel: w, horde, general: g, chimney: c, dropped, finds: f, sauna: s } = n;
  if (s.open(n) && Math.hypot(s.x - w.x, s.y - w.y) < SEES) return [s.x, s.y];
  if (g.slot >= 0) {
    const dx = w.x - horde.x[g.slot];
    const dy = w.y - horde.y[g.slot];
    const d = Math.hypot(dx, dy) || 1;
    return [horde.x[g.slot] + (dx * CIRCLE - dy * 30) / d, horde.y[g.slot] + (dy * CIRCLE + dx * 30) / d];
  }
  if (f.sack) return [f.sackX, f.sackY];
  if (f.bellFor > 0) return [f.bellX, f.bellY];
  if (c.lit) return [c.goalX, c.goalY];
  let near = SIGHT;
  let at: [number, number] = [w.x, w.y];
  for (let i = 0; i < dropped.x.length; i++) {
    const d = Math.hypot(dropped.x[i] - w.x, dropped.y[i] - w.y);
    if (!dropped.alive[i] || d >= near) continue;
    near = d;
    at = [dropped.x[i], dropped.y[i]];
  }
  return at;
}

/** How close walking by (mx, my) brings him to the grumps he sees and the notes flying at him, nearer in time weighing more,
 * plus the px a step ending in a song ring costs: it takes 1 / SLOW as long. */
function danger(n: Night, mx: number, my: number) {
  const { wichtel: w, horde, general: g } = n;
  const charging = g.threatens();
  const [sx, sy] = ahead(n, mx, my, EASE);
  let sum = Math.hypot(sx, sy) * (1 / pace({ x: w.x + sx, y: w.y + sy }, horde) - 1);
  for (let i = 0; i < MAX; i++) {
    if (!horde.grumpy(i) || Math.hypot(w.x - horde.x[i], w.y - horde.y[i]) > SIGHT) continue;
    if (i === g.slot && !charging) continue; // harmless to touch
    for (const t of AHEAD) {
      const [ox, oy] = ahead(n, mx, my, t);
      sum += weigh(gapTo(n, i, w.x + ox, w.y + oy, t) - BODY - horde.radius(i), t);
    }
  }
  sum += notes(n, g.notes, NOTE_SIZE, [mx, my]) + notes(n, n.poppers.corks, CORK, [mx, my]);
  for (const balls of [g.lobs, n.throwers.lobs, n.icers.lobs]) sum += lobs(n, balls, mx, my);
  return sum;
}

/** The danger of the snowballs coming down, each where its shadow lies, as he gets there walking by (mx, my). */
function lobs(n: Night, balls: Lobs, mx: number, my: number) {
  const { wichtel: w } = n;
  let sum = 0;
  for (let k = 0; k < balls.land.length; k++) {
    const t = balls.land[k];
    if (t <= 0 || t > AHEAD[AHEAD.length - 1]) continue;
    const [ox, oy] = ahead(n, mx, my, t);
    const gap = Math.hypot(w.x + ox - balls.toX[k], w.y + oy - balls.toY[k]);
    sum += weigh(gap - BODY - balls.size, t);
  }
  return sum;
}

/** The danger of a gap of `gap` px in `t` s. */
function weigh(gap: number, t: number) {
  if (gap < 4) return 60 / (t + 0.2);
  return gap < 30 ? (30 - gap) / 6 : 0;
}

/** The danger of a boss's notes or the tin soldiers' corks in flight, each `size` px on its straight line. */
function notes(n: Night, flying: Notes, size: number, [mx, my]: [number, number]) {
  const { wichtel: w } = n;
  const { x, y, vx, vy, life } = flying;
  let sum = 0;
  for (let k = 0; k < life.length; k++) {
    if (life[k] <= 0) continue;
    for (const t of AHEAD) {
      if (t > life[k]) break;
      const [ox, oy] = ahead(n, mx, my, t);
      const gap = Math.hypot(w.x + ox - x[k] - vx[k] * t, w.y + oy - y[k] - vy[k] * t);
      sum += weigh(gap - BODY - size, t);
    }
  }
  return sum;
}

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
  const soldier = horde.kind[i] === NUTCRACKER;
  const still = soldier && horde.turning(i) ? 0 : 1; // a wind-up soldier stands while its key turns
  const d = Math.hypot(w.x - x, w.y - y) || 1;
  const walks = d <= (HALTS[horde.kind[i]] ?? 0) ? 0 : SPEED / d; // at its stop it sings, throws or fires where it stands
  const vx = (soldier ? horde.vx[i] * still : (w.x - x) * walks) + place.belt(x, y); // a belt carries it on
  const vy = soldier ? horde.vy[i] * still : (w.y - y) * walks;
  return Math.hypot(px - x - vx * t, py - y - vy * t);
}

/** Whether slot i is a jumper, or a charger past walking in. */
function acting({ kind, act }: Horde, i: number) {
  return kind[i] === JUMPER || (kind[i] === CHARGER && act[i] > 0);
}

/** As gapTo, for a jumper, a gap too wide to heed while it is in the air, and for a charger to the line of its dash. */
function actGap({ kind, act, x, y, vx, vy }: Horde, i: number, [px, py]: [number, number], t: number) {
  const left = kind[i] === JUMPER ? airLeft(act[i]) : dashLeft(act[i]);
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

/** How far he will have gone in `t` s walking by (mx, my): there at once on snow; on the lake's ice his velocity eases to it over SLIDE;
 * a factory belt under him carries him on. */
function ahead({ wichtel: w, speed, place }: Night, mx: number, my: number, t: number): [number, number] {
  const tx = mx * speed + place.belt(w.x, w.y);
  const ty = my * speed;
  if (!w.ice) return [tx * t, ty * t];
  const gap = Math.hypot(tx - w.vx, ty - w.vy);
  const turn = Math.min(t, (gap * SLIDE) / speed); // s until his velocity is the keys' aim
  const eased = gap > 0 ? (speed * turn * turn) / (2 * SLIDE * gap) : 0; // share of the change in velocity, times s, by then
  return [
    w.vx * turn + (tx - w.vx) * eased + tx * (t - turn),
    w.vy * turn + (ty - w.vy) * eased + ty * (t - turn),
  ];
}
