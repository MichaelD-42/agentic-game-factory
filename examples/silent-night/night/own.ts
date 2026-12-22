import { FROST_OWN } from "./frost";
import { APPLE, CHARGER, FIR, GINGER, ICER, JUMPER, ROLLER, SHOOTER, SNOWBALLER, type Horde } from "./horde";
import { Icers } from "./icers";
import { Poppers } from "./poppers";
import { Rollers } from "./rollers";
import { Throwers } from "./throwers";
import { theme } from "./themes";
import { WAVES, crest, wave } from "./waves";
import type { Random } from "./random";

/** Grumpy ones of a kind about at once at most, or their attacks leave no gap to walk through; one
 * or two more late in the night, as the spawn table's `own` grows. */
export const MOST = {
  [SNOWBALLER]: 4,
  [JUMPER]: 5,
  [CHARGER]: 3,
  [SHOOTER]: 2,
  [ICER]: 3,
  [GINGER]: 2,
  [FIR]: 3,
  [APPLE]: 3,
  [ROLLER]: 3,
} as const;

export const MORE = 2; // of a kind late in the night beyond MOST
const FAR: readonly number[] = [SNOWBALLER, SHOOTER, ICER, ROLLER]; // but never of those who hit from afar: with five a player who only dodged fell asleep in every fourth try (sim, 2026-12-22)

/** What a night's place says of its own grumps. */
type Own = { own: readonly number[]; share: number };

/** Now and then the new Humbug in slot i is one of the night's `own` kinds instead, the later in the night the more often,
 * most often in a tide that is theirs and on a spike's crest. */
export function enlist(horde: Horde, i: number, { own, share }: Own, clock: number, rand: Random) {
  const times = WAVES[wave(clock)].own;
  const often =
    (horde.frost > 100 ? FROST_OWN : 1) * share * times * theme(clock).own * (crest(clock) ? 2 : 1);
  if (own.length === 0 || often === 0 || rand() >= often) return;
  const kind = own[Math.floor(rand() * own.length)];
  const more = FAR.includes(kind) ? 0 : Math.min(MORE, Math.max(0, Math.floor(times) - 1));
  if (horde.about(kind) >= (MOST as Record<number, number>)[kind] + more) return;
  horde.become(i, kind);
}

/** A new night's grumps who send something from afar, each kind by itself and all together. */
export function senders() {
  const throwers = new Throwers();
  const poppers = new Poppers();
  const icers = new Icers();
  const rollers = new Rollers();
  return { throwers, poppers, icers, rollers, senders: [throwers, poppers, icers, rollers] };
}
