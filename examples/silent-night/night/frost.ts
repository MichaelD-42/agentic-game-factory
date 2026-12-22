import type { Horde } from "./horde";

type Waves = { waves: number }; // a Night: its percent of the spawn table, without frost.ts importing night.ts back

// Frost, a night's opt-in harder mode, set on its sign on the night map: more grumps, faster and tougher ones, hardly a breather and every kind
// from the first night on (the person's call, 2026-12-22: it must be a serious step up). Points and soldiers are rounded up.
export const FROST_POINTS = 150; // percent: each grump's grump points, a boss's aside
export const FROST_WAVES = 150; // percent: how often Humbugs come, and the soldiers in a row
const FEWER = 3; // mugs of cocoa he sets out with less
const FROST_PACE = 1.1; // times their full speed the grumps walk; a plain night's are slower
export const FROST_LULL = 0.8; // how fast at least the spawn table's gaps run in a breather
export const FROST_OWN = 1.5; // times as often a night's own kinds come
const KEEP = 1.5; // the hut counts a Frost night's crumbs this many times; the joy bar counts each once

/** The crumbs the hut keeps of the `picked` a night ended with: 1.5x when it was played on Frost. */
export const haul = (picked: number, frosty: boolean) => (frosty ? Math.round(picked * KEEP) : picked);

/** s between new Humbugs, for the spawn table's `gap`. */
export const spawnGap = (n: Waves, gap: number) => (gap * 100) / n.waves;

/** Soldiers in a row, for the spawn table's `count`. */
export const soldiers = (n: Waves, count: number) => Math.ceil((count * n.waves) / 100);

/** Turns fresh night n to Frost: its grumps, the first few on the ring too, have more grump points, its waves are bigger. */
export function frost(n: Waves & { horde: Horde; cocoa: number; mugs: number }) {
  const { horde } = n;
  n.cocoa = n.mugs -= FEWER;
  n.waves = FROST_WAVES;
  horde.frost = FROST_POINTS;
  horde.pace = FROST_PACE;
  for (let i = 0; i < horde.alive.length; i++)
    if (horde.alive[i]) horde.full[i] = horde.grump[i] = horde.points(horde.kind[i]);
}

/** Sets fresh night n to what the map and the hut chose: Frost, or the cosy mode. */
export function mode(n: Parameters<typeof frost>[0] & { wakes: number }, frosty: boolean, cosy: boolean) {
  n.wakes = cosy ? 1 : 0;
  if (frosty) frost(n);
}
