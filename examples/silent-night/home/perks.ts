// Hut upgrades bought with kept crumbs. Prices from the balance sim: a delivering night earns a
// median 94 crumbs, a dodging one 38 (30 seeds, 2026-12-01), so the first buy takes about a night
// and the whole set about twelve.

/** Each perk's tier prices, in order. */
export const PERKS = {
  cocoa: [60, 150], // +1 mug a tier
  magnet: [40, 80, 160], // magnet mittens: a wider crumb pull
  boots: [40, 80, 160], // quick boots: a faster walk
  cards: [250], // a fourth card at each level-up
  banish: [120], // a third Banish a night
  // the Workshop's unlocks, one price each, gifts dearer than passives: all six take about 7 delivering nights
  baubles: [120],
  star: [120],
  reindeer: [120],
  scarf: [90],
  lantern: [90],
  sock: [90],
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
