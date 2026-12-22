import { WEARS } from "../night/wear";
import { NIGHTS, count } from "./nights";
import { PERKS, perks, type Perk, type Stash } from "./perks";

const KEY = "silent-night"; // one localStorage entry, JSON: { crumbs, perks, met, wear, cosy, places }, places holding each night's state by its place

/** What the save says of a place; a night that has none yet is left out. */
type Kept = { won?: unknown; frost?: unknown; frosted?: unknown; hung?: unknown; best?: unknown };
const MARKS = ["won", "frost", "frosted", "hung"] as const; // the stash holds a bit a night of each, 1 for night 1

const whole = (v: unknown): v is number => typeof v === "number" && Number.isSafeInteger(v) && v >= 0;
const object = (v: unknown) => (typeof v === "object" && v !== null ? (v as Record<string, unknown>) : {});

const BEFORE = ["woods", "village", "lake", "bakery", "factory", "castle"]; // the road while a save knew nights only by number
/** The places of a save from then: `nights` won in a row, a bit a night for the rest. Without `road` 6 it knew no bakery, and who had
 * won the night after it has won it too, so no elf is lost. */
function placed(saved: Record<string, unknown>) {
  const road = saved.road === BEFORE.length ? BEFORE : BEFORE.filter((place) => place !== "bakery");
  const bits = (v: unknown) => (whole(v) && v < 1 << road.length ? v : 0);
  const nights = whole(saved.nights) ? saved.nights : 0;
  const places: Record<string, Kept> = {};
  road.forEach((place, k) => {
    const has = (v: unknown) => (bits(v) & (1 << k)) !== 0;
    const best: unknown = Array.isArray(saved.best) ? saved.best[k] : 0;
    places[place] = {
      won: k < nights,
      frost: has(saved.frost),
      frosted: has(saved.frosted),
      hung: has(saved.hung),
      best,
    };
  });
  places.bakery ??= { won: places.factory.won };
  return places;
}

/** Reads each night's state from the save's `places` into `stash`. */
function settle(stash: Stash, places: Record<string, unknown>) {
  NIGHTS.forEach(({ place }, k) => {
    const kept: Kept = object(places[place]);
    for (const mark of MARKS) if (kept[mark] === true) stash[mark] |= 1 << k;
    if (whole(kept.best)) stash.best[k] = kept.best;
  });
}

/** How many elves the hut has welcomed; before the bakery its elf, the fourth, was not among them. */
function welcomed({ met, places, road }: Record<string, unknown>) {
  if (!whole(met)) return 0;
  return places === undefined && road === undefined && met > 3 ? met + 1 : met;
}

/** A saved stash; anything missing, corrupt or impossible reads as 0 crumbs, a night not won, a perk not bought, or Frost off. */
export function parse(raw: string | null): Stash {
  const stash = {
    crumbs: 0,
    perks: perks(),
    won: 0,
    met: 0,
    frost: 0,
    frosted: 0,
    hung: 0,
    wear: 0,
    cosy: false,
    best: NIGHTS.map(() => 0),
  };
  try {
    const saved = object(JSON.parse(raw ?? ""));
    if (whole(saved.crumbs)) stash.crumbs = saved.crumbs;
    stash.met = welcomed(saved);
    stash.cosy = saved.cosy === true;
    if (whole(saved.wear) && saved.wear < WEARS.length) stash.wear = saved.wear;
    const places = saved.places === undefined ? placed(saved) : object(saved.places);
    settle(stash, places);
    const bought = object(saved.perks);
    for (const k of Object.keys(PERKS) as Perk[]) {
      const tier = bought[k];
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
  const { crumbs, perks, won } = kept();
  return crumbs > 0 || won > 0 || Object.values(perks).some((tier) => tier > 0);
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
    const { crumbs, perks, met, wear, cosy, best } = stash;
    const places: Record<string, Kept> = {};
    NIGHTS.forEach(({ place }, k) => {
      const kept: Kept = {};
      for (const mark of MARKS) if (stash[mark] & (1 << k)) kept[mark] = true;
      if (best[k] > 0) kept.best = best[k];
      if (Object.keys(kept).length > 0) places[place] = kept;
    });
    localStorage.setItem(KEY, JSON.stringify({ crumbs, perks, met, wear, cosy, places }));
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
  try {
    const stash = parse(localStorage.getItem(KEY)); // not through kept(), as in keep()
    stash.hung |= 1 << k;
    save(stash);
  } catch {
    // blocked storage: the hut's tree stays as it was
  }
  return count(hung | (1 << k));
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

/** Adds a night's crumbs to the hut's stash, night `won` (0 for night 1, -1 for none) to the nights won, and night `frosted`, won
 * on Frost, to its frost stars; returns the stash saved, or undefined when storage is blocked. */
export function keep(crumbs: number, won: number, frosted = -1) {
  try {
    // read here, not through kept(): a failed read must skip the save, never overwrite the stash with one night
    const stash = parse(localStorage.getItem(KEY));
    stash.crumbs += crumbs;
    if (won >= 0) stash.won |= 1 << won;
    if (frosted >= 0) stash.frosted |= 1 << frosted;
    return save(stash) ? stash : undefined;
  } catch {
    return undefined; // blocked storage: the night still ends, its crumbs just aren't kept
  }
}
