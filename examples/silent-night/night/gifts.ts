import type { Random } from "./random";
import type { Wichtel } from "./walk";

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
  "pin",
  "toy",
  "baubles",
  "star",
  "reindeer",
  "scarf",
  "lantern",
  "sock",
  "fight",
  "parade",
  "blizzard",
  "whirl",
  "lights",
  "sleigh",
  "herd",
  "northstar",
  "garland",
  "double",
  "cocoa",
] as const;
export type Upgrade = (typeof UPGRADES)[number];
export type Tiers = Record<Exclude<Upgrade, "cocoa">, number>;
export const GIFTS = [
  "aura",
  "cane",
  "hug",
  "bells",
  "icicle",
  "pin",
  "toy",
  "baubles",
  "star",
  "reindeer",
] as const; // upgrades that add a gift; the rest deepen cookies or are passives
/** Each evolution's gift and the lever or passive it pairs with: with the gift at the top tier and its partner taken at any,
 * every offer holds it; taken, it takes the gift's slot. */
export const EVOLUTIONS = {
  fight: ["hug", "count"],
  parade: ["toy", "count"],
  blizzard: ["icicle", "quick"],
  whirl: ["cane", "quick"],
  lights: ["aura", "power"],
  sleigh: ["bells", "power"],
  herd: ["reindeer", "scarf"],
  northstar: ["star", "lantern"],
  garland: ["baubles", "sock"],
  double: ["pin", "scarf"],
} as const;
export type Evolution = keyof typeof EVOLUTIONS;
export const TOP = 5; // tiers per upgrade; an evolution has one
export const SLOTS = 4; // gifts the Wichtel carries at most, cookies included

/** The part of a night that levels up. */
export type Leveling = {
  tiers: Tiers;
  level: number;
  offer: Upgrade[];
  rand: Random;
  cards: number;
  pool: readonly Upgrade[]; // upgrades this night may offer: an elf's gift only once she is freed
  banishes: number; // Banishes left this night
};

export function tiers(): Tiers {
  return {
    count: 0,
    power: 0,
    quick: 0,
    aura: 0,
    cane: 0,
    hug: 0,
    bells: 0,
    icicle: 0,
    pin: 0,
    toy: 0,
    baubles: 0,
    star: 0,
    reindeer: 0,
    scarf: 0,
    lantern: 0,
    sock: 0,
    fight: 0,
    parade: 0,
    blizzard: 0,
    whirl: 0,
    lights: 0,
    sleigh: 0,
    herd: 0,
    northstar: 0,
    garland: 0,
    double: 0,
  };
}

const SCARF = 0.08; // share faster he walks each warm-scarf tier
const LANTERN = 0.1; // share farther every gift reaches each lantern tier
const LUCK = 0.1; // chance each lucky-sock tier that a calmed grump drops a second crumb

/** The passives at their tiers: the lantern's reach on his gifts, the sock's luck on the crumbs; returns the scarf's share of his walk. */
export function passives(w: Wichtel, crumbs: { luck: number }, t: Tiers) {
  w.far = 1 + LANTERN * t.lantern;
  crumbs.luck = LUCK * t.sock;
  return 1 + SCARF * t.scarf;
}

const STEEP = 5; // the level from which the bar grows twice as fast: the crowds of a night's later minutes leave crumbs enough

/** Crumbs that fill the joy bar at this level: the first card after 3 crumbs, each later one 3 crumbs further, from STEEP on 6. */
export function joyFor(level: number) {
  return 3 * (level + Math.max(0, level - STEEP));
}

/** Gifts the Wichtel carries: cookies always, plus each new gift taken. */
export function owned(n: Pick<Leveling, "tiers">) {
  return 1 + GIFTS.filter((g) => n.tiers[g] > 0).length;
}

export function isGift(u: Upgrade): u is (typeof GIFTS)[number] {
  return (GIFTS as readonly Upgrade[]).includes(u);
}

export function isEvolution(u: Upgrade): u is Evolution {
  return u in EVOLUTIONS;
}

function legal(n: Leveling, u: Upgrade) {
  if (u === "cocoa") return false;
  if (isEvolution(u)) {
    const [gift, partner] = EVOLUTIONS[u];
    return n.tiers[u] === 0 && n.tiers[gift] >= TOP && n.tiers[partner] > 0;
  }
  if (n.tiers[u] >= TOP) return false;
  return !isGift(u) || n.tiers[u] > 0 || owned(n) < SLOTS;
}

/** Opens a level-up: every evolution ready first, then up to `cards` different legal upgrades in a random order, topped up
 * with cocoa when fewer are left. */
export function levelUp(n: Leveling) {
  n.level++;
  n.offer.length = 0;
  const pool = n.pool.filter((u) => legal(n, u)); // once a level-up, never per frame
  for (const u of pool) if (isEvolution(u) && n.offer.length < n.cards) n.offer.push(u);
  for (const u of n.offer) pool.splice(pool.indexOf(u), 1);
  while (n.offer.length < n.cards && pool.length > 0)
    n.offer.push(pool.splice(Math.floor(n.rand() * pool.length), 1)[0]);
  if (n.offer.length < n.cards) n.offer.push("cocoa");
}

/** Gives one upgrade out of a sack at once, an evolution that is ready first, cocoa when nothing else is left; returns it. */
export function grant(n: Leveling, rand: Random): Upgrade {
  const pool = n.pool.filter((u) => legal(n, u)); // once a sack, never per frame
  const u = pool.find(isEvolution) ?? pool[Math.floor(rand() * pool.length)] ?? "cocoa";
  if (u !== "cocoa") n.tiers[u]++;
  return u;
}

/** Banishes card k: its upgrade leaves the night's pool and a fresh legal card, else cocoa, takes its place; returns whether it did.
 * Never cocoa, never without a Banish left, never with nothing fresh to deal. */
export function banish(n: Leveling, k: number) {
  const gone = n.offer[k];
  if (n.banishes <= 0 || gone === undefined || gone === "cocoa") return false;
  const fresh = n.pool.filter((u) => u !== gone && legal(n, u) && !n.offer.includes(u));
  const dealt = fresh.length > 0 ? fresh[Math.floor(n.rand() * fresh.length)] : "cocoa";
  if (n.offer.includes(dealt)) return false;
  n.pool = n.pool.filter((u) => u !== gone);
  n.offer[k] = dealt;
  n.banishes--;
  return true;
}
