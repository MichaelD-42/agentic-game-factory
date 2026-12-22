import { MARCH, NUTCRACKER, type Horde } from "./horde";
import type { Random } from "./random";
import type { Wichtel } from "./walk";

/** The spawn table, one row per minute of the night from 0:00, the last held: s between new packs of Humbugs, Humbugs in a
 * pack, s between nutcracker rows (0: none), soldiers per row, the grump points new grumps have beyond their kind's, how many
 * times its `share` a night's own kinds come, and the crowd below which a spike's packs hurry. Later in the night more come at
 * once rather than tougher ones, so his better cookies feel better (the person's call, 2026-12-22). themes.ts varies it by tide. */
export const WAVES = [
  { gap: 0.83, pack: 1, march: 0, soldiers: 0, tough: 0, own: 0, least: 0 },
  { gap: 0.72, pack: 1, march: 6.7, soldiers: 5, tough: 4, own: 1, least: 6 },
  { gap: 1.3, pack: 2, march: 4.5, soldiers: 8, tough: 7, own: 1.4, least: 12 },
  { gap: 1.3, pack: 3, march: 4.5, soldiers: 9, tough: 10, own: 2, least: 20 },
  { gap: 1.2, pack: 4, march: 4.5, soldiers: 10, tough: 13, own: 2.5, least: 28 },
  { gap: 0.9, pack: 4, march: 3.7, soldiers: 11, tough: 16, own: 3, least: 34 },
] as const;
export const LATE = 2; // the table row from which a night's own `late` makes its grumps tougher

export const TIDE = 40; // s from one spike to the next: grumps come in tides, not evenly (the person's call, 2026-12-21)
export const FLOOD = 24; // s of it they press; then a breather
export const CREST = 16; // s into a tide its last packs come: one bigger, and twice as many of the night's own among them
const RATES = [1.4, 0.4]; // how fast the table's gaps run in each: together as many grumps as evenly

/** Whether a clock time is a spike's crest. */
export const crest = (clock: number) => clock % TIDE >= CREST && clock % TIDE < FLOOD;

/** How fast the spawn table's gaps run at a clock time: a spike, then a breather. */
export const tide = (clock: number) => RATES[clock % TIDE < FLOOD ? 0 : 1];

const APART = 18; // px between soldiers side by side
const APART_DOWN = 20; // px when they stand one below the other, marching sideways: closer, each hides the next one's legs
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

/** The side the next pack comes from (rad): any; from table row AHEAD one in EVERY within CONE ahead of his walk. */
export function side(w: Wichtel, rand: Random, wave: number) {
  const ahead = wave >= AHEAD && moving(w) && rand() < 1 / EVERY;
  return ahead ? heading(w) + (rand() - 0.5) * CONE : rand() * Math.PI * 2;
}

const HEAP: readonly [across: number, behind: number][] = [
  [0, 0],
  [-20, 9],
  [21, 12],
  [-9, 28],
  [12, 31],
  [0, 48],
  [-25, 46],
]; // px each of a pack stands from its first one: a loose bunch, the ring behind them

/** Humbug k of a pack on the ring at `angle`, out of view as the first is. */
export function humbug(horde: Horde, w: Wichtel, ring: number, angle: number, k = 0) {
  const [ox, oy] = [Math.cos(angle), Math.sin(angle)];
  const [across, behind] = HEAP[k];
  return horde.spawnAt(w.x + ox * (ring + behind) - oy * across, w.y + oy * (ring + behind) + ox * across);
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

type Sending = { horde: Horde; wichtel: Wichtel; ring: number; rand: Random };
const TRAY = 5; // biscuits at most that come in together
const SPACED = 16; // px between two

/** Small ones of `kind`, biscuits or little firs, come running from one side of the ring, half as many as a row has soldiers. */
export function tray({ horde, wichtel: w, ring, rand }: Sending, soldiers: number, kind: number) {
  const angle = rand() * Math.PI * 2;
  const [ox, oy] = [Math.cos(angle), Math.sin(angle)];
  const count = Math.min(TRAY, Math.ceil(soldiers / 2));
  for (let k = 0; k < count; k++) {
    const along = (k - (count - 1) / 2) * SPACED;
    horde.spawnAt(w.x + ox * ring - oy * along, w.y + oy * ring + ox * along, kind);
  }
}

const SWARM = 9; // almonds at most that come in together
const DEEP = 3; // in ranks of so many

/** Small ones of `kind` come in one tight swarm, three to every four soldiers a row has. */
export function swarm({ horde, wichtel: w, ring, rand }: Sending, soldiers: number, kind: number) {
  const angle = rand() * Math.PI * 2;
  const [ox, oy] = [Math.cos(angle), Math.sin(angle)];
  const count = Math.min(SWARM, Math.ceil((soldiers * 3) / 4));
  for (let k = 0; k < count; k++) {
    const along = ((k % DEEP) - 1) * SPACED + (rand() - 0.5) * SPACED;
    const out = ring + Math.floor(k / DEEP) * SPACED;
    horde.spawnAt(w.x + ox * out - oy * along, w.y + oy * out + ox * along, kind);
  }
}
