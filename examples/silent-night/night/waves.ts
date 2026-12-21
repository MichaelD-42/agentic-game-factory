import { MARCH, NUTCRACKER, type Horde } from "./horde";
import type { Random } from "./random";
import type { Wichtel } from "./walk";

/** The spawn table, one row per minute of the night from 0:00, the last held: s between new Humbugs, s between
 * nutcracker rows (0: none), soldiers per row and the grump points new grumps have beyond their kind's. */
export const WAVES = [
  { gap: 1.0, march: 0, soldiers: 0, tough: 0 },
  { gap: 0.9, march: 8, soldiers: 5, tough: 5 },
  { gap: 1.2, march: 6, soldiers: 8, tough: 11 },
  { gap: 0.9, march: 6, soldiers: 9, tough: 18 },
  { gap: 0.7, march: 6, soldiers: 10, tough: 25 },
  { gap: 0.5, march: 5, soldiers: 11, tough: 32 },
] as const;
export const LATE = 2; // the table row from which a night's own `late` makes its grumps tougher

export const TIDE = 40; // s from one spike to the next: grumps come in tides, not evenly (the person's call, 2026-12-21)
export const FLOOD = 24; // s of it they press; then a breather
const RATES = [1.4, 0.4]; // how fast the table's gaps run in each: together as many grumps as evenly

/** How fast the spawn table's gaps run at a clock time: a spike, then a breather. */
export const tide = (clock: number) => RATES[clock % TIDE < FLOOD ? 0 : 1];

const APART = 14; // px between soldiers side by side
const APART_DOWN = 17; // px when they stand one below the other, marching sideways: closer, each hides the next one's legs
const AIM = 40; // px at most a row's path passes beside the Wichtel
const WARN = 60; // px at least the night's first row passes beside him, so he sees a row before one hits
const AHEAD = 3; // the table row from which rows and Humbugs come from where he walks
const EVERY = 4; // from then one row and one Humbug in this many come from ahead
const CONE = Math.PI / 3; // rad: the spread of the Humbugs ahead

/** Where a row starts on the ring (rad, from the Wichtel out) and how far beside him its path passes (px). */
export type Aim = { angle: number; aside: number };

/** The table row for a clock time in seconds. */
export function wave(clock: number) {
  return Math.min(Math.floor(clock / 60), WAVES.length - 1);
}

function moving(w: Wichtel) {
  return w.x !== w.prevX || w.y !== w.prevY;
}

function heading(w: Wichtel) {
  return Math.atan2(w.y - w.prevY, w.x - w.prevX);
}

/** Aims the night's row number `rows`: the first passes WARN to WARN + 20 px beside him; from table row AHEAD every
 * EVERYth comes head-on from where he walks, a line across his path; the rest from a random side. */
export function aimRow(aim: Aim, w: Wichtel, rows: number, wave: number, rand: Random) {
  const ahead = wave >= AHEAD && rows % EVERY === EVERY - 1 && moving(w);
  aim.angle = ahead ? heading(w) : rand() * Math.PI * 2;
  aim.aside = rows === 0 ? (rand() < 0.5 ? -1 : 1) * (WARN + rand() * (AIM / 2)) : (rand() * 2 - 1) * AIM;
}

/** A Humbug on the ring; from table row AHEAD one in EVERY appears within CONE ahead of his walk. */
export function humbug(horde: Horde, w: Wichtel, ring: number, rand: Random, wave: number) {
  const ahead = wave >= AHEAD && moving(w) && rand() < 1 / EVERY;
  const angle = ahead ? heading(w) + (rand() - 0.5) * CONE : rand() * Math.PI * 2;
  return horde.spawnAt(w.x + Math.cos(angle) * ring, w.y + Math.sin(angle) * ring);
}

/** A row of soldiers on the ring where `aim` says, marching across past the Wichtel; returns how many fit in the pool. */
export function marchRow(horde: Horde, w: Wichtel, ring: number, aim: Aim, soldiers: number) {
  const ox = Math.cos(aim.angle); // from the Wichtel out to the row's start
  const oy = Math.sin(aim.angle);
  const apart = Math.abs(ox) > Math.abs(oy) ? APART_DOWN : APART;
  let spawned = 0;
  for (let k = 0; k < soldiers; k++) {
    const along = aim.aside + (k - (soldiers - 1) / 2) * apart; // across the heading, -oy and ox
    const x = w.x + ox * ring - oy * along;
    const y = w.y + oy * ring + ox * along;
    if (horde.spawnAt(x, y, NUTCRACKER, -ox * MARCH, -oy * MARCH) >= 0) spawned++;
  }
  return spawned;
}
