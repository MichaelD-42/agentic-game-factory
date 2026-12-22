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
const POOL = "A level-up can now offer it.";
// Each perk's icon, name and what it does; the magnet shows crumbs, as the mitten is the level-up's quick hands
export const SHOP: Record<Perk, [string, string, string]> = {
  cocoa: ["icon-mug", "Cocoa", "One more mug of cocoa each night: one more bump before he sleeps."],
  magnet: ["icon-crumb", "Magnet", "Crumbs fly to him from a quarter farther away."],
  boots: ["icon-boots", "Boots", "He walks faster, every night."],
  cards: ["icon-card", "4th card", "Four cards to pick from at each level-up, not three."],
  banish: ["icon-banish", "Banish", "Throw out three unwanted cards a night, not two."],
  baubles: ["bauble", "Baubles", `He drops baubles that pop on grumps. ${POOL}`],
  star: ["xmas-star", "Star", `A beam of light sweeps round him. ${POOL}`],
  reindeer: ["reindeer", "Reindeer", `One stops by him, then charges the crowd. ${POOL}`],
  scarf: ["icon-scarf", "Scarf", `He walks 8 % faster. ${POOL}`],
  lantern: ["icon-lantern", "Lantern", `Gifts reach 10 % farther. ${POOL}`],
  sock: ["icon-sock", "Sock", `Calmed grumps drop more crumbs. ${POOL}`],
};
// won: a bit per night won (1 for night 1); met: the elves the hut has welcomed; frost: a bit per night (1 for night 1)
// played on Frost; frosted: a bit per night won on Frost, its sign's frost star
export type Stash = {
  crumbs: number;
  perks: Perks;
  won: number;
  met: number;
  frost: number;
  frosted: number;
  best: number[]; // s of each night's fastest win, 0 before one
  hung: number; // a bit per night whose hidden ornament hangs on the hut's tree
  cosy: boolean; // once a night he wakes with fresh cocoa; turns Frost off, and Frost turns it off
  wear: number; // what he wears beside his cap, of WEARS
  cookie: number; // what he throws, of COOKIES
  parts: number; // a bit per part of the child's snowman found
  snowman: number[]; // the part he wears at each of SLOTS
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
