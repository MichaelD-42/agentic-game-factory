import { TILE } from "./ice";
import { MAX, type Horde } from "./horde";
import type { Wichtel } from "./walk";

export const BELT = 40; // px/s a belt carries whatever stands on it
export const WIDE = 24; // px across a belt

// The toy factory's conveyor belts on the floor's tile, repeated with it, so the simulation and the drawn floor agree.
// [x, y, length, way] in the tile: each runs along x from (x, y), way 1 right or -1 left; about a tenth of the floor.
export const BELTS = [
  [24, 64, 280, 1],
  [200, 196, 288, -1],
  [40, 328, 240, -1],
  [280, 432, 256, 1],
] as const;

/** px/s along x the belt under the world point (x, y) carries it, signed; 0 off every belt. */
export function onBelt(x: number, y: number) {
  for (const [bx, by, length, way] of BELTS)
    if (wrap(y - by) < WIDE && wrap(x - bx) < length) return way * BELT; // y first: it rules out most belts
  return 0;
}

/** The belts of `belt` carry him and every grump standing on one. */
export function carry(w: Wichtel, horde: Horde, belt: (x: number, y: number) => number, dt: number) {
  w.x += belt(w.x, w.y) * dt;
  for (let i = 0; i < MAX; i++) if (horde.alive[i]) horde.x[i] += belt(horde.x[i], horde.y[i]) * dt;
}

function wrap(d: number) {
  return d - TILE * Math.floor(d / TILE); // faster than % in the balance sim
}
