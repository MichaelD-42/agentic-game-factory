import type { Random } from "./random";

/** What a level-up card offers: three cookie levers, two new gifts, and a mug of cocoa when little else is left. */
export const UPGRADES = ["count", "power", "quick", "aura", "cane", "cocoa"] as const;
export type Upgrade = (typeof UPGRADES)[number];
export type Tiers = Record<Exclude<Upgrade, "cocoa">, number>;
export const TOP = 5; // tiers per upgrade
export const SLOTS = 4; // gifts the Wichtel carries at most, cookies included
const CARDS = 3; // cards per level-up

/** The part of a night that levels up. */
type Leveling = { tiers: Tiers; level: number; offer: Upgrade[]; rand: Random };

export function tiers(): Tiers {
  return { count: 0, power: 0, quick: 0, aura: 0, cane: 0 };
}

/** Crumbs that fill the joy bar at this level: the first card after about 7 crumbs, each later one 3 crumbs further. */
export function joyFor(level: number) {
  return 4 + 3 * level;
}

/** Gifts the Wichtel carries: cookies always, plus each new gift taken. */
export function owned(n: Pick<Leveling, "tiers">) {
  return 1 + (n.tiers.aura > 0 ? 1 : 0) + (n.tiers.cane > 0 ? 1 : 0);
}

function legal(n: Leveling, u: Upgrade) {
  if (u === "cocoa") return false;
  if (n.tiers[u] >= TOP) return false;
  const gift = u === "aura" || u === "cane";
  return !gift || n.tiers[u] > 0 || owned(n) < SLOTS;
}

/** Opens a level-up: up to three different legal upgrades in a random order, topped up with cocoa when fewer are left. */
export function levelUp(n: Leveling) {
  n.level++;
  n.offer.length = 0;
  const pool = UPGRADES.filter((u) => legal(n, u)); // once a level-up, never per frame
  while (n.offer.length < CARDS && pool.length > 0)
    n.offer.push(pool.splice(Math.floor(n.rand() * pool.length), 1)[0]);
  if (n.offer.length < CARDS) n.offer.push("cocoa");
}
