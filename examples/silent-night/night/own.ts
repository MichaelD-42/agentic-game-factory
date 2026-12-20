import { CHARGER, ICER, JUMPER, MAX, SHOOTER, SNOWBALLER, type Horde } from "./horde";
import { Icers } from "./icers";
import { Poppers } from "./poppers";
import { Throwers } from "./throwers";
import type { Random } from "./random";

const FROM = 1; // the spawn table's row, so the minute, from which a night's own grumps come
/** Grumpy ones of a kind about at once at most, or their attacks leave no gap to walk through. */
export const MOST = { [SNOWBALLER]: 4, [JUMPER]: 5, [CHARGER]: 3, [SHOOTER]: 3, [ICER]: 3 } as const;

/** What a night's place says of its own grumps. */
type Own = { own: readonly number[]; share: number };

/** Now and then the new Humbug in slot i is one of the night's `own` kinds instead, as tough. */
export function enlist(horde: Horde, i: number, { own, share }: Own, wave: number, rand: Random) {
  if (own.length === 0 || wave < FROM || rand() >= share) return;
  const kind = own[Math.floor(rand() * own.length)];
  let about = 0;
  for (let j = 0; j < MAX; j++) if (horde.kind[j] === kind && horde.grumpy(j)) about++;
  if (about >= (MOST as Record<number, number>)[kind]) return;
  horde.kind[i] = kind;
  horde.royal[i] = 0;
}

/** A new night's grumps who send something from afar, each kind by itself and all together. */
export function senders() {
  const throwers = new Throwers();
  const poppers = new Poppers();
  const icers = new Icers();
  return { throwers, poppers, icers, senders: [throwers, poppers, icers] };
}
