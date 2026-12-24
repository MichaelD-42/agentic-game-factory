import { WEARS } from "../night/wear";
import { ALL, COOKIES, SLOTS, has, partOf } from "./dress";
import { NIGHTS, count } from "./nights";
import { PERKS, perks, type Perk, type Stash } from "./perks";

const KEYS = ["silent-night", "silent-night-2", "silent-night-3"]; // a localStorage entry a game, JSON: { crumbs, perks, met, wear, cosy, cookie, parts, snowman, places }, places holding each night's state by its place

const LAST = "silent-night-game"; // the game played last, 0 for Game 1
export const GAMES = KEYS.map((_, n) => n); // the three games

let playing = last(); // not read again: another tab may play another game

function last() {
  try {
    const n = Number(localStorage.getItem(LAST));
    return n in KEYS ? n : 0;
  } catch {
    return 0; // storage blocked, or none
  }
}

/** The game being played, 0 for Game 1. */
export const game = () => playing;

/** From now on game `n` is played, and read and saved below. */
export function play(n: number) {
  playing = n;
  try {
    localStorage.setItem(LAST, String(n));
  } catch {
    // storage blocked: Continue forgets which it was
  }
}

/** What the save says of a place; a night that has none yet is left out. */
type Kept = { won?: unknown; frost?: unknown; frosted?: unknown; hung?: unknown; best?: unknown };
const MARKS = ["won", "frost", "frosted", "hung"] as const; // the stash holds a bit a night of each, 1 for night 1

const whole = (v: unknown): v is number => typeof v === "number" && Number.isSafeInteger(v) && v >= 0;
const object = (v: unknown) => (typeof v === "object" && v !== null ? (v as Record<string, unknown>) : {});

/** Reads each night's state from the save's `places` into `stash`. */
function settle(stash: Stash, places: Record<string, unknown>) {
  NIGHTS.forEach(({ place }, k) => {
    const kept: Kept = object(places[place]);
    for (const mark of MARKS) if (kept[mark] === true) stash[mark] |= 1 << k;
    if (whole(kept.best)) stash.best[k] = kept.best;
  });
}

/** Reads the cookie and the snowman, who wears only what was found. */
function dress(stash: Stash, { cookie, parts, snowman }: Record<string, unknown>) {
  if (whole(cookie) && cookie < COOKIES.length) stash.cookie = cookie;
  if (whole(parts) && parts < 1 << ALL) stash.parts = parts;
  if (!Array.isArray(snowman)) return;
  SLOTS.forEach((slot, i) => {
    const k: unknown = snowman[i];
    if (whole(k) && k < slot.parts.length && has(stash.parts, i, k)) stash.snowman[i] = k;
  });
}

/** A saved stash; one from before the nights were kept by place starts afresh (the person's call, 2026-12-22), and anything missing, corrupt or impossible reads as 0 crumbs, a night not won, a perk not bought, or Frost off. */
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
    cookie: 0,
    parts: 0,
    snowman: SLOTS.map(() => 0),
    cosy: false,
    best: NIGHTS.map(() => 0),
  };
  try {
    const saved = object(JSON.parse(raw ?? ""));
    if (saved.places === undefined) return stash;
    if (whole(saved.crumbs)) stash.crumbs = saved.crumbs;
    if (whole(saved.met)) stash.met = saved.met;
    stash.cosy = saved.cosy === true;
    if (whole(saved.wear) && saved.wear < WEARS.length) stash.wear = saved.wear;
    dress(stash, saved);
    settle(stash, object(saved.places));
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
export function kept(n = playing) {
  try {
    return parse(localStorage.getItem(KEYS[n]));
  } catch {
    return parse(null); // storage can be missing or blocked (private mode): a fresh hut
  }
}

/** Whether game `n` holds anything yet: then it is only ever continued. */
export function saved(n = playing) {
  const { crumbs, perks, won, hung, parts } = kept(n);
  return crumbs + won + hung + parts > 0 || Object.values(perks).some((tier) => tier > 0);
}

/** Empties game `n`, a grown-up's reset. */
export function forget(n: number) {
  try {
    localStorage.removeItem(KEYS[n]);
  } catch {
    // storage blocked: nothing was saved
  }
}

/** Writes the stash, after a buy in the hut; returns whether it was saved. */
export function save(stash: Stash) {
  try {
    const { best, crumbs, perks, met, wear, cosy, cookie, parts, snowman } = stash;
    const places: Record<string, Kept> = {};
    NIGHTS.forEach(({ place }, k) => {
      const kept: Kept = {};
      for (const mark of MARKS) if (stash[mark] & (1 << k)) kept[mark] = true;
      if (best[k] > 0) kept.best = best[k];
      if (Object.keys(kept).length > 0) places[place] = kept;
    });
    localStorage.setItem(
      KEYS[playing],
      JSON.stringify({ crumbs, perks, met, wear, cosy, cookie, parts, snowman, places }),
    );
    return true;
  } catch {
    return false; // blocked storage: the buy shows in the hut but is lost, as the night reads the save
  }
}

/** Turns Frost on or off for night k (0 for night 1) in the stash; returns whether it was saved. */
export function toggleFrost(k: number) {
  try {
    const stash = parse(localStorage.getItem(KEYS[playing])); // not through kept(), as in keep()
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
    const stash = parse(localStorage.getItem(KEYS[playing])); // not through kept(), as in keep()
    stash.hung |= 1 << k;
    save(stash);
  } catch {
    // blocked storage: the hut's tree stays as it was
  }
  return count(hung | (1 << k));
}

/** Keeps part `n` of the snowman, found in the snow, at once; he puts it on where he still wears what he had from the start.
 * Returns how many are found. */
export function find(n: number) {
  const { parts } = kept();
  try {
    const stash = parse(localStorage.getItem(KEYS[playing])); // not through kept(), as in keep()
    const { slot, k } = partOf(n);
    stash.parts |= 1 << n;
    if (stash.snowman[slot] === 0) stash.snowman[slot] = k;
    save(stash);
  } catch {
    // blocked storage: the snowman stays as he was
  }
  return count(parts | (1 << n));
}

/** Keeps night k's win (0 for night 1) after `seconds`, if it is its fastest. Returns whether it beat an earlier one. */
export function record(k: number, seconds: number) {
  try {
    const stash = parse(localStorage.getItem(KEYS[playing])); // not through kept(), as in keep()
    const time = Math.floor(seconds);
    const was = stash.best[k];
    if (was > 0 && was <= time) return false;
    stash.best[k] = time;
    return save(stash) && was > 0;
  } catch {
    return false; // blocked storage: the map shows no time
  }
}

/** Adds a night's crumbs to the hut's stash, night `won` (0 for night 1, -1 for none) to the nights won, and night `frosted`, won
 * on Frost, to its frost stars; returns the stash saved, or undefined when storage is blocked. */
export function keep(crumbs: number, won: number, frosted = -1) {
  try {
    // read here, not through kept(): a failed read must skip the save, never overwrite the stash with one night
    const stash = parse(localStorage.getItem(KEYS[playing]));
    stash.crumbs += crumbs;
    if (won >= 0) stash.won |= 1 << won;
    if (frosted >= 0) stash.frosted |= 1 << frosted;
    return save(stash) ? stash : undefined;
  } catch {
    return undefined; // blocked storage: the night still ends, its crumbs just aren't kept
  }
}
