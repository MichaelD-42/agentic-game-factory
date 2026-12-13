import { expect, test } from "vitest";
import { GRUMP } from "./horde";
import { EVERY } from "./cookies";
import { COCOA, night, pick, stepNight, type Night } from "./night";
import { SLOTS, TOP, UPGRADES, isEvolution, isGift, joyFor, levelUp, owned, type Upgrade } from "./gifts";
import { random } from "./random";
import { perks } from "../home/perks";

const STEP = 1 / 60;
const FAR = 2000; // the ring: the night's first Humbugs stay out of the way

/** The spec's nine evolutions: each one's gift and the lever or passive it pairs with. */
const PAIRS = [
  ["fight", "hug", "count"],
  ["parade", "toy", "count"],
  ["blizzard", "icicle", "quick"],
  ["whirl", "cane", "quick"],
  ["lights", "aura", "power"],
  ["sleigh", "bells", "power"],
  ["herd", "reindeer", "scarf"],
  ["northstar", "star", "lantern"],
  ["garland", "baubles", "sock"],
] as const;

function run(n: Night, seconds: number) {
  for (let t = 0; t < seconds; t += STEP) stepNight(n, 0, 0, STEP);
}

/** The offer has one to `n.cards` different cards, each a legal upgrade, every evolution ready among them, and cocoa only
 * when fewer than that are legal. */
function expectLegal(n: Night, offer: Upgrade[]) {
  expect(offer.length).toBeGreaterThan(0);
  expect(offer.length).toBeLessThanOrEqual(n.cards);
  expect(new Set(offer).size).toBe(offer.length);
  const ready = PAIRS.filter(([e, g, p]) => n.tiers[e] === 0 && n.tiers[g] === TOP && n.tiers[p] === TOP).map(
    ([e]) => e,
  );
  const legal = n.pool.filter(
    (u) =>
      u !== "cocoa" &&
      !isEvolution(u) &&
      n.tiers[u] < TOP &&
      (!isGift(u) || n.tiers[u] > 0 || owned(n) < SLOTS),
  );
  legal.push(...ready);
  for (const e of ready.slice(0, n.cards)) expect(offer).toContain(e);
  for (const u of offer) {
    if (u === "cocoa") expect(legal.length).toBeLessThan(n.cards);
    else expect(legal).toContain(u);
  }
  expect(owned(n)).toBeLessThanOrEqual(SLOTS);
}

test("every offer is legal, over many nights of random picks", () => {
  for (let seed = 1; seed <= 200; seed++) {
    // odd seeds with the hut's fourth card, every third without Aino's snowball hug
    const n = night(seed, FAR, { ...perks(), cards: seed % 2 }, seed % 3 ? 1 : 0);
    const choose = random(seed * 7919);
    for (let level = 0; level < 100; level++) {
      levelUp(n);
      const offer = [...n.offer];
      if (offer.length === 1 && offer[0] === "cocoa") break; // only once every tier is at the top
      expectLegal(n, offer);
      pick(n, Math.floor(choose() * offer.length));
      expect(n.offer.length).toBe(0);
    }
    expect([...n.offer]).toEqual(["cocoa"]);
    expectAllTaken(n);
  }
});

/** Every upgrade in the pool at its top tier, every evolution whose two halves are in it taken, nothing else. */
function expectAllTaken(n: Night) {
  for (const u of UPGRADES)
    if (u !== "cocoa" && !isEvolution(u)) expect(n.tiers[u]).toBe(n.pool.includes(u) ? TOP : 0);
  for (const [e, g, p] of PAIRS) expect(n.tiers[e], e).toBe(n.pool.includes(g) && n.pool.includes(p) ? 1 : 0);
}

test("a pick raises its tier; cocoa refills one mug, never past full", () => {
  const n = night(1, FAR);
  n.offer.push("aura", "cocoa");
  pick(n, 0);
  expect(n.tiers.aura).toBe(1);
  n.cocoa = COCOA - 2;
  n.offer.push("cocoa");
  pick(n, 0);
  expect(n.cocoa).toBe(COCOA - 1);
  n.cocoa = COCOA;
  n.offer.push("cocoa");
  pick(n, 0);
  expect(n.cocoa).toBe(COCOA);
});

test("crumbs fill the joy bar; a full bar opens an offer and the night waits for a pick", () => {
  const n = night(1, FAR);
  const { x, y } = n.wichtel;
  for (let i = 0; i < joyFor(n.level); i++) n.dropped.drop(x + 1, y);
  run(n, 0.2);
  expect(n.offer.length).toBe(3);
  expect(n.level).toBe(2);
  expect(n.joy).toBe(0);
  const clock = n.clock;
  stepNight(n, 1, 0, STEP);
  expect(n.clock).toBe(clock);
  expect(n.wichtel.x).toBe(x);
  pick(n, 0);
  stepNight(n, 1, 0, STEP);
  expect(n.clock).toBeGreaterThan(clock);
});

test("more cookies: each tier throws one more cookie per throw", () => {
  const n = night(1, FAR);
  n.tiers.count = 2;
  n.safe = 999;
  n.horde.spawnAt(n.wichtel.x + 120, n.wichtel.y);
  run(n, EVERY + STEP);
  expect(n.cookies.life.filter((life) => life > 0).length).toBe(3);
});

/** The live cookies' flight directions, as unit vectors rounded to a tenth. */
function aims(n: Night) {
  const out: string[] = [];
  for (let c = 0; c < n.cookies.life.length; c++) {
    if (n.cookies.life[c] <= 0) continue;
    const v = Math.hypot(n.cookies.vx[c], n.cookies.vy[c]);
    out.push(`${(n.cookies.vx[c] / v).toFixed(1)},${(n.cookies.vy[c] / v).toFixed(1)}`);
  }
  return out.sort();
}

test("more cookies: each cookie of a throw aims at its own grump, nearest first", () => {
  const n = night(1, FAR);
  n.tiers.count = 2;
  n.safe = 999;
  const { x, y } = n.wichtel;
  n.horde.spawnAt(x + 60, y); // nearest: right
  n.horde.spawnAt(x, y - 90); // up
  n.horde.spawnAt(x - 120, y); // left
  n.horde.spawnAt(x, y + 150); // fourth nearest: no cookie left for it
  run(n, EVERY + STEP);
  expect(aims(n)).toEqual(["-1.0,0.0", "0.0,-1.0", "1.0,0.0"]);
});

test("more cookies: with fewer grumps than cookies, the spare ones aim at the nearest again", () => {
  const n = night(1, FAR);
  n.tiers.count = 2;
  n.safe = 999;
  n.horde.spawnAt(n.wichtel.x + 140, n.wichtel.y);
  run(n, EVERY + STEP);
  expect(aims(n)).toEqual(["1.0,0.0", "1.0,0.0", "1.0,0.0"]);
});

test("bigger cookies: at tier 2 one cookie calms a Humbug", () => {
  const n = night(1, FAR);
  n.tiers.power = 2;
  n.safe = 999;
  n.spawnIn = 999;
  const i = n.horde.count;
  n.horde.spawnAt(n.wichtel.x + 60, n.wichtel.y);
  run(n, 1.2);
  expect(n.pacified).toBe(1);
  expect(n.cookies.life.filter((life) => life > 0).length).toBeLessThanOrEqual(1);
  expect(n.horde.grump[i]).toBeLessThanOrEqual(0);
  expect(GRUMP).toBe(4);
});

test("quick hands: each tier shortens the wait after a throw", () => {
  const n = night(1, FAR);
  n.tiers.quick = 2;
  n.safe = 999;
  n.horde.spawnAt(n.wichtel.x + 150, n.wichtel.y);
  while (!n.cookies.life.some((life) => life > 0)) stepNight(n, 0, 0, STEP);
  expect(n.cookies.wait).toBeCloseTo(EVERY * 0.85 ** 2, 5); // read on the step of the throw
});

test("the glitter aura calms a Humbug that stays near, and leaves a far one alone", () => {
  const n = night(1, FAR);
  n.tiers.aura = 1;
  n.safe = 999;
  n.spawnIn = 999;
  n.cookies.wait = 999; // only the aura works here
  const near = n.horde.count;
  n.horde.spawnAt(n.wichtel.x + 20, n.wichtel.y);
  const far = near + 1;
  n.horde.spawnAt(n.wichtel.x, n.wichtel.y + 150);
  run(n, 0.1);
  n.horde.x[near] = n.wichtel.x + 20; // hold it inside the ring against its waddle
  n.horde.y[near] = n.wichtel.y;
  for (let t = 0; t < 3 && n.horde.calm[near] === 0; t += STEP) {
    n.horde.x[near] = n.wichtel.x + 20;
    n.horde.y[near] = n.wichtel.y;
    stepNight(n, 0, 0, STEP);
  }
  expect(n.horde.calm[near]).toBeGreaterThan(0);
  expect(n.horde.grump[far]).toBe(GRUMP);
});

test("the candy cane flies out at a grump, calms what it passes and comes back", () => {
  const n = night(1, FAR);
  n.tiers.cane = 1;
  n.safe = 999;
  n.spawnIn = 999;
  n.cookies.wait = 999;
  const i = n.horde.count;
  n.horde.spawnAt(n.wichtel.x + 70, n.wichtel.y);
  let flew = false;
  for (let t = 0; t < 3 && !(flew && n.cane.out < 0); t += STEP) {
    stepNight(n, 0, 0, STEP);
    flew ||= n.cane.out >= 0;
  }
  expect(flew).toBe(true);
  expect(n.cane.out).toBe(-1); // home again
  expect(n.horde.grump[i]).toBeLessThan(GRUMP);
});

test("an evolution is in every offer once its gift and its pair are both at tier 5, never before, and gone once taken", () => {
  for (const [e, g, p] of PAIRS) {
    const n = night(
      3,
      FAR,
      { ...perks(), baubles: 1, star: 1, reindeer: 1, scarf: 1, lantern: 1, sock: 1 },
      4,
    );
    const tiers = n.tiers as Record<string, number>;
    const offers = () => {
      let seen = 0;
      for (let k = 0; k < 20; k++) {
        levelUp(n);
        if ((n.offer as string[]).includes(e)) seen++;
        n.offer.length = 0;
      }
      return seen;
    };
    tiers[g] = TOP;
    tiers[p] = TOP - 1;
    expect(offers(), `${e} with ${p} at 4`).toBe(0);
    tiers[g] = TOP - 1;
    tiers[p] = TOP;
    expect(offers(), `${e} with ${g} at 4`).toBe(0);
    tiers[g] = TOP;
    expect(offers(), e).toBe(20);
    const slots = owned(n);
    levelUp(n);
    pick(n, (n.offer as string[]).indexOf(e));
    expect(tiers[e], e).toBe(1);
    expect(owned(n), `${e} takes its gift's slot`).toBe(slots);
    expect(offers(), `${e} once taken`).toBe(0);
  }
});
