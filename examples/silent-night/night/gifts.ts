import type { Random } from "./random";

/** What a level-up card offers: three cookie levers, new gifts, and a mug of cocoa when little else is left. */
export const UPGRADES = [
  "count",
  "power",
  "quick",
  "aura",
  "cane",
  "hug",
  "bells",
  "icicle",
  "toy",
  "cocoa",
] as const;
export type Upgrade = (typeof UPGRADES)[number];
export type Tiers = Record<Exclude<Upgrade, "cocoa">, number>;
export const GIFTS = ["aura", "cane", "hug", "bells", "icicle", "toy"] as const; // upgrades that add a gift; the rest deepen cookies
export const TOP = 5; // tiers per upgrade
export const SLOTS = 4; // gifts the Wichtel carries at most, cookies included

/** The part of a night that levels up. */
type Leveling = {
  tiers: Tiers;
  level: number;
  offer: Upgrade[];
  rand: Random;
  cards: number;
  pool: readonly Upgrade[]; // upgrades this night may offer: an elf's gift only once she is freed
};

export function tiers(): Tiers {
  return { count: 0, power: 0, quick: 0, aura: 0, cane: 0, hug: 0, bells: 0, icicle: 0, toy: 0 };
}

/** Crumbs that fill the joy bar at this level: the first card after 3 crumbs, each later one 3 crumbs further. */
export function joyFor(level: number) {
  return 3 * level;
}

/** Gifts the Wichtel carries: cookies always, plus each new gift taken. */
export function owned(n: Pick<Leveling, "tiers">) {
  return 1 + GIFTS.filter((g) => n.tiers[g] > 0).length;
}

export function isGift(u: Upgrade): u is (typeof GIFTS)[number] {
  return (GIFTS as readonly Upgrade[]).includes(u);
}

function legal(n: Leveling, u: Upgrade) {
  if (u === "cocoa") return false;
  if (n.tiers[u] >= TOP) return false;
  return !isGift(u) || n.tiers[u] > 0 || owned(n) < SLOTS;
}

/** Opens a level-up: up to `cards` different legal upgrades in a random order, topped up with cocoa when fewer are left. */
export function levelUp(n: Leveling) {
  n.level++;
  n.offer.length = 0;
  const pool = n.pool.filter((u) => legal(n, u)); // once a level-up, never per frame
  while (n.offer.length < n.cards && pool.length > 0)
    n.offer.push(pool.splice(Math.floor(n.rand() * pool.length), 1)[0]);
  if (n.offer.length < n.cards) n.offer.push("cocoa");
}
