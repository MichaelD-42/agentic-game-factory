// Hut upgrades bought with kept crumbs. Everything together takes 15 to 25 of a skilled night's median crumbs
// (balance.test.ts): one night bought far too much (the person, 2026-12-04).

/** Each perk's tier prices, in order. */
export const PERKS = {
  cocoa: [210, 525], // +1 mug a tier
  magnet: [140, 280, 560], // magnet mittens: a wider crumb pull
  boots: [140, 280, 560], // quick boots: a faster walk
  cards: [875], // a fourth card at each level-up
  banish: [420], // a third Banish a night
  // the Workshop's unlocks, one price each, gifts dearer than passives
  baubles: [420],
  star: [420],
  reindeer: [420],
  scarf: [315],
  lantern: [315],
  sock: [315],
} as const;
export type Perk = keyof typeof PERKS;
export const WORKSHOP = ["baubles", "star", "reindeer", "scarf", "lantern", "sock"] as const; // skills a level-up offers only once bought here
export type Perks = Record<Perk, number>;
// Each perk's icon, name and effect; the magnet shows crumbs, as the mitten is the level-up's quick hands
export const SHOP: Record<Perk, [string, string, string]> = {
  cocoa: ["mug", "Cocoa", "+1 mug"],
  magnet: ["crumb", "Magnet", "Pull far"],
  boots: ["boot", "Boots", "Faster"],
  cards: ["card", "4th card", "+1 card"],
  banish: ["banish", "Banish", "+1 banish"],
  baubles: ["bauble", "Baubles", "New gift"],
  star: ["xmas-star", "Star", "New gift"],
  reindeer: ["reindeer", "Reindeer", "New gift"],
  scarf: ["scarf", "Scarf", "Passive"],
  lantern: ["lantern", "Lantern", "Passive"],
  sock: ["sock", "Sock", "Passive"],
};
// nights: won so far, each frees an elf; met: the elves the hut has welcomed; frost: a bit per night (1 for night 1)
// played on Frost; frosted: a bit per night won on Frost, its sign's frost star
export type Stash = {
  crumbs: number;
  perks: Perks;
  nights: number;
  met: number;
  frost: number;
  frosted: number;
};

export function perks(): Perks {
  return {
    cocoa: 0,
    magnet: 0,
    boots: 0,
    cards: 0,
    banish: 0,
    baubles: 0,
    star: 0,
    reindeer: 0,
    scarf: 0,
    lantern: 0,
    sock: 0,
  };
}

/** Perk k's next tier price; undefined at its top tier. */
export function price(p: Perks, k: Perk): number | undefined {
  return (PERKS[k] as readonly number[])[p[k]];
}

/** Buys perk k's next tier when the stash affords it; returns whether it did. */
export function buy(stash: Pick<Stash, "crumbs" | "perks">, k: Perk) {
  const cost = price(stash.perks, k);
  if (cost === undefined || cost > stash.crumbs) return false;
  stash.crumbs -= cost;
  stash.perks[k]++;
  return true;
}
