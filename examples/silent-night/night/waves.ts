import { MARCH, NUTCRACKER, type Horde } from "./horde";
import type { Random } from "./random";
import type { Wichtel } from "./walk";

/** The spawn table, one row per minute of the night from 0:00, the last held: s between new Humbugs, s between
 * nutcracker rows (0: none) and soldiers per row. */
export const WAVES = [
  { gap: 2.5, march: 0, soldiers: 0 },
  { gap: 2.0, march: 0, soldiers: 0 },
  { gap: 1.4, march: 15, soldiers: 6 },
  { gap: 1.0, march: 12, soldiers: 7 },
  { gap: 0.8, march: 10, soldiers: 8 },
  { gap: 0.6, march: 8, soldiers: 9 },
] as const;

const APART = 14; // px between soldiers side by side
const AIM = 40; // px at most a row's path passes beside the Wichtel

/** The table row for a clock time in seconds. */
export function wave(clock: number) {
  return Math.min(Math.floor(clock / 60), WAVES.length - 1);
}

/** A row of soldiers on the ring at a random side, marching across past the Wichtel; returns how many fit in the pool. */
export function marchRow(horde: Horde, w: Wichtel, ring: number, rand: Random, soldiers: number) {
  const angle = rand() * Math.PI * 2;
  const ox = Math.cos(angle); // from the Wichtel out to the row's start
  const oy = Math.sin(angle);
  const aside = (rand() * 2 - 1) * AIM;
  let spawned = 0;
  for (let k = 0; k < soldiers; k++) {
    const along = aside + (k - (soldiers - 1) / 2) * APART; // across the heading, -oy and ox
    const x = w.x + ox * ring - oy * along;
    const y = w.y + oy * ring + ox * along;
    if (horde.spawnAt(x, y, NUTCRACKER, -ox * MARCH, -oy * MARCH)) spawned++;
  }
  return spawned;
}
