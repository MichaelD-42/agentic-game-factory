import { PERKS, perks, type Perk, type Stash } from "./perks";

const KEY = "silent-night"; // one localStorage entry, JSON: { crumbs, perks, nights, met }

const whole = (v: unknown): v is number => typeof v === "number" && Number.isSafeInteger(v) && v >= 0;

/** A saved stash; anything missing, corrupt or impossible reads as 0 crumbs or nights, or a perk not bought. */
export function parse(raw: string | null): Stash {
  const stash = { crumbs: 0, perks: perks(), nights: 0, met: 0 };
  try {
    const saved = JSON.parse(raw ?? "") as {
      crumbs?: unknown;
      perks?: Partial<Record<Perk, unknown>>;
      nights?: unknown;
      met?: unknown;
    };
    if (whole(saved.crumbs)) stash.crumbs = saved.crumbs;
    if (whole(saved.nights)) stash.nights = saved.nights;
    if (whole(saved.met)) stash.met = saved.met;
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

/** Adds a night's crumbs to the hut's stash, and a won night to the nights won; returns the nights won saved, or undefined when storage is blocked. */
export function keep(crumbs: number, won: boolean) {
  try {
    // read here, not through kept(): a failed read must skip the save, never overwrite the stash with one night
    const stash = parse(localStorage.getItem(KEY));
    stash.crumbs += crumbs;
    if (won) stash.nights++;
    return save(stash) ? stash.nights : undefined;
  } catch {
    return undefined; // blocked storage: the night still ends, its crumbs just aren't kept
  }
}
