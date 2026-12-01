const KEY = "silent-night"; // one localStorage entry, JSON: { crumbs }

/** The crumbs in a saved stash; anything missing, corrupt or impossible is a fresh start at 0. */
export function parse(raw: string | null) {
  try {
    const { crumbs } = JSON.parse(raw ?? "") as { crumbs?: unknown };
    return typeof crumbs === "number" && Number.isSafeInteger(crumbs) && crumbs >= 0 ? crumbs : 0;
  } catch {
    return 0;
  }
}

/** The crumbs kept in the hut, over every night so far. */
export function kept() {
  try {
    return parse(localStorage.getItem(KEY));
  } catch {
    return 0; // storage can be missing or blocked (private mode): a fresh hut
  }
}

/** Adds a night's crumbs to the hut's stash. */
export function keep(crumbs: number) {
  try {
    // read here, not through kept(): a failed read must skip the save, never overwrite the stash with one night
    localStorage.setItem(KEY, JSON.stringify({ crumbs: parse(localStorage.getItem(KEY)) + crumbs }));
  } catch {
    // blocked storage: the night still ends, its crumbs just aren't kept
  }
}
