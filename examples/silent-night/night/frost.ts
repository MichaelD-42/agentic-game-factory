import type { Horde } from "./horde";

type Waves = { waves: number }; // a Night: its percent of the spawn table, without frost.ts importing night.ts back

// Frost, a night's opt-in harder mode, set on its sign on the night map: tougher grumps at full speed and bigger waves, each rounded
// up so every grump and every row meets the spec's range, not only the lever.
export const FROST_POINTS = 130; // percent: each grump's grump points, a boss's aside
export const FROST_WAVES = 120; // percent: how often Humbugs come, and the soldiers in a row
const KEEP = 1.5; // the hut counts a Frost night's crumbs this many times; the joy bar counts each once

/** The crumbs the hut keeps of the `picked` a night ended with: 1.5x when it was played on Frost. */
export const haul = (picked: number, frosty: boolean) => (frosty ? Math.round(picked * KEEP) : picked);

/** s between new Humbugs, for the spawn table's `gap`. */
export const spawnGap = (n: Waves, gap: number) => (gap * 100) / n.waves;

/** Soldiers in a row, for the spawn table's `count`. */
export const soldiers = (n: Waves, count: number) => Math.ceil((count * n.waves) / 100);

/** Turns fresh night n to Frost: its grumps, the first few on the ring too, have more grump points, its waves are bigger. */
export function frost(n: Waves & { horde: Horde }) {
  const { horde } = n;
  n.waves = FROST_WAVES;
  horde.frost = FROST_POINTS;
  horde.pace = 1;
  for (let i = 0; i < horde.alive.length; i++)
    if (horde.alive[i]) horde.full[i] = horde.grump[i] = horde.points(horde.kind[i]);
}

/** Sets fresh night n to what the map and the hut chose: Frost, or the cosy mode. */
export function mode(n: Parameters<typeof frost>[0] & { wakes: number }, frosty: boolean, cosy: boolean) {
  n.wakes = cosy ? 1 : 0;
  if (frosty) frost(n);
}
