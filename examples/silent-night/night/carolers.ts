import { CAROLER, MAX, type Horde } from "./horde";
import type { Random } from "./random";
import type { Wichtel } from "./walk";

export const SONG = 40; // px around a singer inside which the Wichtel wades through the song
export const SLOW = 0.6; // his speed's share inside a song ring
export const GROUP = 3; // carolers in a group
const APART = 14; // px between two carolers of a group, side by side on the ring
export const CHOIRS = 3; // groups singing at once at most, or they ring him in a band of song (with 3 and 170 boss points a bot that walks round song rings slept on 20 of 80 skilled nights, with 2 on 15 at 180; sim, 2026-12-13; with no cap and 157 on 48 %; sim, 2026-12-08)

/** Three carolers side by side at one random point on the ring, as tough as the spawn table makes a Humbug. */
export function choir(horde: Horde, w: Wichtel, ring: number, rand: Random) {
  if (singers(horde) > (CHOIRS - 1) * GROUP) return; // three more stay within CHOIRS groups
  const angle = rand() * Math.PI * 2;
  const ox = Math.cos(angle);
  const oy = Math.sin(angle);
  for (let k = 0; k < GROUP; k++) {
    const along = (k - (GROUP - 1) / 2) * APART;
    horde.spawnAt(w.x + ox * ring - oy * along, w.y + oy * ring + ox * along, CAROLER);
  }
}

/** Grumpy carolers about. */
export function singers(horde: Horde) {
  let count = 0;
  for (let i = 0; i < MAX; i++) if (horde.kind[i] === CAROLER && horde.grumpy(i)) count++;
  return count;
}

/** His speed's share: SLOW inside a grumpy caroler's song ring, else all of it. */
export function pace(w: { x: number; y: number }, horde: Horde) {
  for (let i = 0; i < MAX; i++)
    if (horde.kind[i] === CAROLER && horde.grumpy(i) && Math.hypot(horde.x[i] - w.x, horde.y[i] - w.y) < SONG)
      return SLOW;
  return 1;
}
