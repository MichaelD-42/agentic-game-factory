import { PERKS, perks, type Perk, type Stash } from "./perks";

const KEY = "silent-night"; // one localStorage entry, JSON: { crumbs, perks }

const whole = (v: unknown): v is number => typeof v === "number" && Number.isSafeInteger(v) && v >= 0;

/** A saved stash; anything missing, corrupt or impossible reads as 0 crumbs or a perk not bought. */
export function parse(raw: string | null): Stash {
  const stash = { crumbs: 0, perks: perks() };
  try {
    const saved = JSON.parse(raw ?? "") as { crumbs?: unknown; perks?: Partial<Record<Perk, unknown>> };
    if (whole(saved.crumbs)) stash.crumbs = saved.crumbs;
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

/** Writes the stash, after a buy in the hut. */
export function save(stash: Stash) {
  try {
    localStorage.setItem(KEY, JSON.stringify(stash));
  } catch {
    // blocked storage: the buy shows in the hut but is lost, as the night reads the save
  }
}

/** Adds a night's crumbs to the hut's stash. */
export function keep(crumbs: number) {
  try {
    // read here, not through kept(): a failed read must skip the save, never overwrite the stash with one night
    const stash = parse(localStorage.getItem(KEY));
    stash.crumbs += crumbs;
    save(stash);
  } catch {
    // blocked storage: the night still ends, its crumbs just aren't kept
  }
}
