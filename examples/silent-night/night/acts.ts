// How night 1's jumper and night 2's sledge charger move: each runs a timed act in `horde.act`, seconds into it.

import { SPEED } from "./kinds";
import { SLIDE } from "./walk";

export const CROUCH = 0.5; // s a jumper crouches, its landing spot marked on the snow: the warning
export const FLY = 0.5; // s it is in the air, over everyone's heads
const LAND = 0.5; // s it catches its breath where it landed
export const HOP = 76; // px a hop covers at most, half as fast again as a Humbug walks
export const AIM_FROM = 130; // px from the Wichtel a charger stops to take aim
export const AIM = 0.7; // s it aims along the line it will dash: the warning
export const DASH = 170; // px/s it dashes, nearly twice his walk: he steps aside, he cannot outrun it
export const RUN = 1.2; // s a dash lasts: 204 px, well past him
const REST = 1.2; // s it then sits in the snow

/** The part of the horde an act moves; `Horde` fits it, without this file importing horde.ts back. */
export type Acting = Record<"x" | "y" | "vx" | "vy" | "act", Float32Array>;
/** Where the Wichtel is from a grump: `d` px the way (ux, uy). */
export type Way = { ux: number; uy: number; d: number };

/** Jumper i's step: it picks its landing spot as it crouches, at most HOP on. */
export function hop(h: Acting, i: number, { ux, uy, d }: Way, dt: number) {
  if (h.act[i] === 0) {
    const speed = Math.min(HOP, d) / FLY;
    h.vx[i] = ux * speed;
    h.vy[i] = uy * speed;
  }
  if (aloft(h.act[i])) glide(h, i, Math.min(dt, CROUCH + FLY - h.act[i]));
  h.act[i] += dt;
  if (h.act[i] >= CROUCH + FLY + LAND) h.act[i] = 0;
}

/** Whether a jumper `act` s into its act is in the air. */
export function aloft(act: number) {
  return act >= CROUCH && act < CROUCH + FLY;
}

/** s a jumper still moves towards its landing spot; 0 once it landed. */
export function airLeft(act: number) {
  return act < CROUCH ? FLY : Math.max(0, CROUCH + FLY - act);
}

/** Charger i's step, as `hop`'s: it aims where the Wichtel stands as it stops, dashes that way past him, and rests. False
 * while it only walks in. */
export function dash(h: Acting, i: number, { ux, uy, d }: Way, dt: number) {
  if (h.act[i] === 0) {
    if (d > AIM_FROM) return false;
    h.vx[i] = ux * DASH;
    h.vy[i] = uy * DASH;
  }
  if (dashing(h.act[i])) glide(h, i, dt);
  h.act[i] += dt;
  if (h.act[i] >= AIM + RUN + REST) h.act[i] = 0;
  return true;
}

export function dashing(act: number) {
  return act >= AIM && act < AIM + RUN;
}

/** s of its dash a charger has still to go: all of it while it aims, none while it walks in or rests. */
export function dashLeft(act: number) {
  return act === 0 ? 0 : Math.min(RUN, Math.max(0, AIM + RUN - act));
}

/** Slot i goes `dt` s on along its line, or back where that is negative. */
export function glide(h: Acting, i: number, dt: number) {
  h.x[i] += h.vx[i] * dt;
  h.y[i] += h.vy[i] * dt;
}

type Sliding = Acting & { ice: (x: number, y: number) => boolean };

/** An Ice Humbug's step at (wx, wy) px/s: on ice its velocity eases there over SLIDE s, as the Wichtel's does, so it
 * overshoots when he steps aside; off it, at once. */
export function slide(h: Sliding, i: number, wx: number, wy: number, dt: number) {
  const ex = wx - h.vx[i];
  const ey = wy - h.vy[i];
  const share = h.ice(h.x[i], h.y[i]) ? Math.min(1, (SPEED * dt) / SLIDE / (Math.hypot(ex, ey) || 1)) : 1;
  h.vx[i] += ex * share;
  h.vy[i] += ey * share;
  h.x[i] += h.vx[i] * dt;
  h.y[i] += h.vy[i] * dt;
}
