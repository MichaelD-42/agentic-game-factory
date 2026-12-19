import { expect, test } from "vitest";
import { GRUMP } from "./horde";
import { EVERY } from "./cookies";
import { COCOA, night, pick, stepNight, type Night } from "./night";
import { SLOTS, TOP, UPGRADES, banish, isGift, joyFor, levelUp, owned, type Upgrade } from "./gifts";
import { random } from "./random";
import { perks } from "../home/perks";

const STEP = 1 / 60;
const FAR = 2000; // the ring: the night's first Humbugs stay out of the way

function run(n: Night, seconds: number) {
  for (let t = 0; t < seconds; t += STEP) stepNight(n, 0, 0, STEP);
}

/** The offer has one to `n.cards` different cards, each a legal upgrade, and cocoa only when fewer than that are legal. */
function expectLegal(n: Night, offer: Upgrade[]) {
  expect(offer.length).toBeGreaterThan(0);
  expect(offer.length).toBeLessThanOrEqual(n.cards);
  expect(new Set(offer).size).toBe(offer.length);
  const legal = n.pool.filter(
    (u) => u !== "cocoa" && n.tiers[u] < TOP && (!isGift(u) || n.tiers[u] > 0 || owned(n) < SLOTS),
  );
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
    for (const u of UPGRADES) if (u !== "cocoa") expect(n.tiers[u]).toBe(n.pool.includes(u) ? TOP : 0);
  }
});

test("a Banish deals a fresh card in the chosen one's place and takes its upgrade out of the night's pool", () => {
  for (let seed = 1; seed <= 50; seed++) {
    const n = night(seed, FAR);
    levelUp(n);
    const before = [...n.offer];
    expect([n.banishes, banish(n, 1), n.banishes]).toEqual([2, true, 1]);
    expect(new Set(n.offer).size).toBe(3);
    expect([n.offer[0], n.offer[2]]).toEqual([before[0], before[2]]);
    for (let level = 0; level < 40; level++, pick(n, 0), levelUp(n)) expect(n.offer).not.toContain(before[1]);
  }
});

test("a Banish never takes cocoa, nor goes past the night's last; with nothing fresh left it deals cocoa once", () => {
  const n = night(1, FAR);
  n.pool = ["count", "power", "quick", "cocoa"];
  levelUp(n);
  expect(banish(n, 0)).toBe(true);
  expect(n.offer[0]).toBe("cocoa");
  expect([banish(n, 0), banish(n, 1), n.banishes]).toEqual([false, false, 1]); // cocoa, then nothing fresh
  n.pool = UPGRADES;
  expect([banish(n, 1), banish(n, 2), n.banishes]).toEqual([true, false, 0]);
});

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

test("the snowball hug is in the pool only once Aino is freed by a won night", () => {
  expect(night(1, FAR).pool).not.toContain("hug");
  expect(night(1, FAR, perks(), 1).pool).toContain("hug");
});

test("the snowball hug follows the nearest grump, lands on him and calms some of every grump in its burst", () => {
  const n = night(1, FAR, perks(), 1);
  n.tiers.hug = 1;
  n.safe = 999;
  n.spawnIn = 999;
  n.cookies.wait = 999; // only the hug works here
  const { x, y } = n.wichtel;
  const first = n.horde.count;
  for (const dy of [0, -12, 12]) n.horde.spawnAt(x + 80, y + dy); // a crowd the burst covers
  const far = n.horde.spawnAt(x + 80, y + 60); // outside the burst
  n.horde.grump.fill(10, first); // late-night grumps: one snowball does not calm them
  n.horde.flash[far] = 99; // just hit by another gift: the burst leaves its flash alone
  let landed = false;
  for (let t = 0; t < 3 && !landed; t += STEP) {
    // hold them against their waddle, and once the snowball flies move them all 40 px: it follows its grump
    for (let i = first; i <= far; i++) n.horde.x[i] = x + (n.hug.out < 0 ? 80 : 40);
    for (let i = first; i <= far; i++) n.horde.y[i] = y + [0, -12, 12, 60][i - first];
    stepNight(n, 0, 0, STEP);
    landed = n.hug.since === 0;
  }
  expect(landed).toBe(true);
  for (let i = first; i < far; i++) expect(n.horde.grump[i]).toBe(10 - 6);
  expect(n.horde.grump[far]).toBe(10);
  const white = [...n.horde.flash.keys()].filter((i) => n.horde.flash[i] > 0);
  expect(white).toEqual([first, far]); // of the crowd it lands in, only the grump it lands on
});

test("the snowball hug throws every 2 s at tier 1, its flight included", () => {
  const n = night(1, FAR, perks(), 1);
  n.tiers.hug = 1;
  n.safe = 999;
  n.spawnIn = 999;
  n.cookies.wait = 999;
  n.joy = -Infinity; // no cards
  const i = n.horde.spawnAt(n.wichtel.x + 60, n.wichtel.y);
  const throws: number[] = [];
  for (let t = 0; t < 5 && throws.length < 2; t += STEP) {
    n.horde.x[i] = n.wichtel.x + 60; // always one grump in range, never calmed
    n.horde.y[i] = n.wichtel.y;
    n.horde.grump[i] = 99;
    const out = n.hug.out;
    stepNight(n, 0, 0, STEP);
    if (out < 0 && n.hug.out >= 0) throws.push(n.clock);
  }
  expect(throws[1] - throws[0]).toBeCloseTo(2, 1);
});
