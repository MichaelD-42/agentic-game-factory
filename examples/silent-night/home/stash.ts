import { WEARS } from "../night/wear";
import { NIGHTS } from "./nights";
import { PERKS, perks, type Perk, type Stash } from "./perks";

const KEY = "silent-night"; // one localStorage entry, JSON: { crumbs, perks, nights, met, frost, frosted, hung, wear, cosy, best }

const whole = (v: unknown): v is number => typeof v === "number" && Number.isSafeInteger(v) && v >= 0;
const bits = (v: unknown) => (whole(v) && v < 1 << NIGHTS.length ? v : 0); // a bit per night, 1 for night 1

const times = (v: unknown) =>
  NIGHTS.map((_, k) => {
    const s: unknown = Array.isArray(v) ? v[k] : 0;
    return whole(s) ? s : 0;
  });

/** A saved stash; anything missing, corrupt or impossible reads as 0 crumbs or nights, a perk not bought, or Frost off. */
export function parse(raw: string | null): Stash {
  const stash = {
    crumbs: 0,
    perks: perks(),
    nights: 0,
    met: 0,
    frost: 0,
    frosted: 0,
    hung: 0,
    wear: 0,
    cosy: false,
    best: NIGHTS.map(() => 0),
  };
  try {
    const saved = JSON.parse(raw ?? "") as {
      crumbs?: unknown;
      perks?: Partial<Record<Perk, unknown>>;
      nights?: unknown;
      met?: unknown;
      frost?: unknown;
      frosted?: unknown;
      hung?: unknown;
      wear?: unknown;
      cosy?: unknown;
      best?: unknown;
    };
    if (whole(saved.crumbs)) stash.crumbs = saved.crumbs;
    if (whole(saved.nights)) stash.nights = saved.nights;
    if (whole(saved.met)) stash.met = saved.met;
    stash.frost = bits(saved.frost);
    stash.frosted = bits(saved.frosted);
    stash.hung = bits(saved.hung);
    stash.cosy = saved.cosy === true;
    if (whole(saved.wear) && saved.wear < WEARS.length) stash.wear = saved.wear;
    stash.best = times(saved.best);
    for (const k of Object.keys(PERKS) as Perk[]) {
      const tier = saved.perks?.[k];
      if (whole(tier) && tier <= PERKS[k].length) stash.perks[k] = tier;
    }
  } catch {
    // corrupt: a fresh start
  }
  return stash;
}

/** The hut's stash: crumbs kept over every night so far, and the perks bought with them. */
export function kept() {
  try {
    return parse(localStorage.getItem(KEY));
  } catch {
    return parse(null); // storage can be missing or blocked (private mode): a fresh hut
  }
}

/** Whether the hut holds anything yet. */
export function saved() {
  const { crumbs, perks, nights } = kept();
  return crumbs > 0 || nights > 0 || Object.values(perks).some((tier) => tier > 0);
}

/** A new game: erases the stash, never the mute and shake choices. */
export function forget() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    // storage blocked: nothing was saved
  }
}

/** Writes the stash, after a buy in the hut; returns whether it was saved. */
export function save(stash: Stash) {
  try {
    localStorage.setItem(KEY, JSON.stringify(stash));
    return true;
  } catch {
    return false; // blocked storage: the buy shows in the hut but is lost, as the night reads the save
  }
}

/** Turns Frost on or off for night k (0 for night 1) in the stash; returns whether it was saved. */
export function toggleFrost(k: number) {
  try {
    const stash = parse(localStorage.getItem(KEY)); // not through kept(), as in keep()
    stash.frost ^= 1 << k;
    if (stash.frost > 0) stash.cosy = false;
    return save(stash);
  } catch {
    return false; // blocked storage: the night reads the save, so Frost stays as it was
  }
}

/** Hangs night k's hidden ornament (0 for night 1) on the hut's tree at once, however the night ends; returns how many hang there. */
export function hang(k: number) {
  const { hung } = kept();
  let count = 0;
  for (let bits = hung | (1 << k); bits > 0; bits >>= 1) count += bits & 1;
  try {
    const stash = parse(localStorage.getItem(KEY)); // not through kept(), as in keep()
    stash.hung |= 1 << k;
    save(stash);
  } catch {
    // blocked storage: the hut's tree stays as it was
  }
  return count;
}

/** Keeps night k's win (0 for night 1) after `seconds`, if it is its fastest. */
export function record(k: number, seconds: number) {
  try {
    const stash = parse(localStorage.getItem(KEY)); // not through kept(), as in keep()
    const time = Math.floor(seconds);
    if (stash.best[k] > 0 && stash.best[k] <= time) return;
    stash.best[k] = time;
    save(stash);
  } catch {
    // blocked storage: the map shows no time
  }
}

/** Adds a night's crumbs to the hut's stash, a won night to the nights won, and night `frosted` (0 for night 1), won on
 * Frost, to its frost stars; returns the nights won saved, or undefined when storage is blocked. */
export function keep(crumbs: number, won: boolean, frosted = -1) {
  try {
    // read here, not through kept(): a failed read must skip the save, never overwrite the stash with one night
    const stash = parse(localStorage.getItem(KEY));
    stash.crumbs += crumbs;
    if (won) stash.nights++;
    if (frosted >= 0) stash.frosted |= 1 << frosted;
    return save(stash) ? stash.nights : undefined;
  } catch {
    return undefined; // blocked storage: the night still ends, its crumbs just aren't kept
  }
}
