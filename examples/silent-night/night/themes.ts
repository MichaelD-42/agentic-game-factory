import { HUMBUG, SLEEPYHEAD, TIDDLER } from "./horde";
import { TIDE } from "./waves";

/** What sets one tide of grumps apart from the next. */
export type Theme = {
  more: number; // grumps a pack has beyond the spawn table's
  many: number; // times the table's Humbugs a second, and its smallest crowd
  own: number; // times as often a night's own kinds come
  kind: typeof HUMBUG | typeof TIDDLER | typeof SLEEPYHEAD; // what its packs are: all Tiddlers, or a Sleepyhead ahead of Humbugs
};

export const PLAIN: Theme = { more: 0, many: 1, own: 1, kind: HUMBUG };
export const SWARM: Theme = { more: 2, many: 1.6, own: 0.5, kind: TIDDLER };
export const SPECIAL: Theme = { more: 0, many: 0.9, own: 2, kind: HUMBUG };
export const STOUT: Theme = { more: 0, many: 0.45, own: 0.5, kind: SLEEPYHEAD };

const TIDES = [PLAIN, SWARM, SPECIAL, STOUT, SWARM, SPECIAL]; // then plain ones: every kind together, as many as the table says
const LED = 4; // the first tide a Drummer leads

/** The theme of the tide at a clock time. */
export const theme = (clock: number) => TIDES[Math.floor(clock / TIDE)] ?? PLAIN;

/** The number of the tide a Drummer leads at a clock time, or 0 early in the night. */
export function drummed(clock: number) {
  const tide = Math.floor(clock / TIDE);
  return tide < LED ? 0 : tide;
}
