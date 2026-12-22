import { describe, expect, test } from "vitest";
import { skilled } from "./bot";
import { night, pick, stepNight } from "./night";
import { Crumbs } from "./cookies";
import { GENERAL, Horde } from "./horde";
import { FLIGHT as THROWN, Hug, LOB } from "./snowball";
import { PARADE, Toy } from "./toy";
import { Icicle, VOLLEY } from "./icicle";
import { EVERY as GALLOP, Reindeer } from "./reindeer";
import { Baubles } from "./baubles";
import { wichtel } from "./walk";
import { TOP, banish, levelUp, owned, tiers, type Evolution, type GIFTS, type Tiers } from "./gifts";
import { perks } from "../home/perks";
import { nth } from "../home/nights";

const FAR = 2000; // the ring: the night's first Humbugs stay out of the way

/** The spec's ten evolutions: each one's gift and the lever or passive it pairs with. */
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

test("an evolution is in every offer once its gift is at tier 5 and its partner taken at any tier, never before, and gone once taken", () => {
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
    tiers[p] = 0;
    expect(offers(), `${e} without ${p}`).toBe(0);
    tiers[g] = TOP - 1;
    tiers[p] = TOP;
    expect(offers(), `${e} with ${g} at 4`).toBe(0);
    tiers[g] = TOP;
    tiers[p] = 1;
    expect(offers(), e).toBe(20);
    const slots = owned(n);
    levelUp(n);
    pick(n, (n.offer as string[]).indexOf(e));
    expect(tiers[e], e).toBe(1);
    expect(owned(n), `${e} takes its gift's slot`).toBe(slots);
    expect(offers(), `${e} once taken`).toBe(0);
  }
});

test("a banished evolution never comes back that night, and its gift keeps its tier", () => {
  const n = night(3, FAR, perks(), 5);
  Object.assign(n.tiers, { hug: TOP, count: 1 });
  levelUp(n);
  expect(banish(n, n.offer.indexOf("fight"))).toBe(true);
  expect(n.offer).not.toContain("fight");
  for (let k = 0; k < 20; k++) {
    levelUp(n);
    expect(n.offer).not.toContain("fight");
  }
  expect([n.tiers.hug, n.tiers.fight]).toEqual([TOP, 0]);
});

const DT = 1 / 60;

/** A gift round a standing Wichtel, with a grump far too tough to calm at each of `at`, px from him; `step(s)` runs it and
 * returns the grump points it took from each since the last. */
function alone(gift: Hug | Toy | Icicle | Reindeer | Baubles, t: Tiers, at: [number, number][]) {
  const w = wichtel(0, 0);
  const horde = new Horde();
  const crumbs = new Crumbs();
  const slots = at.map(([x, y]) => horde.spawnAt(x, y, GENERAL));
  for (const i of slots) horde.grump[i] = 60000;
  const step = (s: number) => {
    const before = slots.map((i) => horde.grump[i]);
    for (let k = 0; k < Math.round(s / DT); k++) gift.step(w, horde, crumbs, t, DT);
    return slots.map((i, k) => before[k] - horde.grump[i]);
  };
  return { step, crumbs };
}
const flying = (out: Float64Array) => out.filter((s) => s >= 0).length;

test("a Snowball fight's spare snowballs go at the grumps there are, nearest first", () => {
  const hit = (evolved: number, at: [number, number][]) =>
    alone(new Hug(), { ...tiers(), hug: 1, fight: evolved }, at).step(0.5 + THROWN + 0.1);
  const apart: [number, number][] = [
    [60, 0],
    [-100, 0],
  ];
  expect(hit(1, [[60, 0]])).toEqual([LOB * 3]); // all three on the only one
  expect(hit(1, apart)).toEqual([2 * 3, 3]);
  expect(hit(0, apart)).toEqual([4, 0]);
});

test("a Toy parade's spare toys walk to the grumps there are, nearest first", () => {
  const hit = (at: [number, number][]) => alone(new Toy(), { ...tiers(), toy: 1, parade: 1 }, at).step(2.8);
  expect(hit([[60, 0]])).toEqual([PARADE * 14]);
  expect(
    hit([
      [60, 0],
      [-100, 0],
    ]),
  ).toEqual([2 * 14, 14]);
});

test("a Toy parade or a Blizzard taken mid-flight leaves the one in the air alone, and the next goes out in threes", () => {
  for (const [gift, e, every] of [
    [new Toy(), "parade", 3],
    [new Icicle(), "blizzard", 1.2],
  ] as const) {
    const t = { ...tiers(), toy: 1, icicle: 1 };
    const { step } = alone(gift, t, [[150, 0]]);
    step(0.6);
    expect(flying(gift.out), e).toBe(1);
    t[e] = 1;
    step(0.1);
    expect(flying(gift.out), e).toBe(1);
    step(every);
    expect(flying(gift.out), e).toBe(e === "parade" ? PARADE : VOLLEY);
  }
});

test("a Reindeer herd taken mid-gallop leaves that gallop one line wide, and the next is three abreast", () => {
  const herd = new Reindeer(291);
  const t = { ...tiers(), reindeer: 1 };
  const { step } = alone(herd, t, [
    [100, 0],
    [160, 0],
    [40, 40],
  ]);
  step(0.6);
  expect(herd.out).toBeGreaterThanOrEqual(0);
  t.herd = 1;
  expect(step(2.5)).toEqual([16, 16, 0]);
  expect(step(GALLOP)).toEqual([16, 16, 16]);
});

test("a bauble already lying drops its crumb once the Bauble garland is taken", () => {
  const baubles = new Baubles();
  const t = { ...tiers(), baubles: 1 };
  const { step, crumbs } = alone(baubles, t, [[-60, 0]]);
  step(0.6);
  expect([baubles.alive[0], crumbs.lying]).toEqual([1, 0]);
  t.garland = 1;
  baubles.x[0] = -60; // under the grump
  step(DT);
  expect([baubles.popped, crumbs.lying]).toEqual([1, 1]);
});

/** Grump points a second the tier-5 gift `g`, its partner `p` at 1, aims at the grumps of night `played` from 1:30 until the
 * boss wakes or 5:00, evolved into `e` or not, round a skilled player who walks. Cookies alone calm: the gift's own points are counted,
 * never taken, so both meet the same supply of grumps; taken, a tier-5 gift already calms nearly all that come. */
function walking(
  [e, g, p]: readonly [Evolution, (typeof GIFTS)[number], keyof Tiers],
  evolved: boolean,
  played: number,
  ring: number,
  seed: number,
) {
  const shop = { ...perks(), baubles: 1, star: 1, reindeer: 1, scarf: 1, lantern: 1, sock: 1 };
  const n = night(seed, ring, shop, 5, played);
  Object.assign(n.tiers, { count: 2, power: 3, quick: 2 });
  n.tiers[p] = Math.max(1, n.tiers[p]);
  n.tiers[g] = TOP;
  n.tiers[e] = evolved ? 1 : 0;
  n.joy = -Infinity;
  n.safe = Infinity;
  n.finds.step = () => 0; // no sack's upgrades, no bell's wave: only the evolution differs
  Object.assign(n.chimney, { gaps: () => 0.5 }); // houses a minute apart: the same window for every gift it measures
  const { horde, cookies } = n;
  const hit = horde.hit.bind(horde);
  const bake = cookies.step.bind(cookies);
  let baking = false;
  let points = 0;
  cookies.step = (...args) => {
    baking = true;
    const calmed = bake(...args);
    baking = false;
    return calmed;
  };
  horde.hit = (...args) => {
    if (baking) return hit(...args);
    if (n.clock >= 90) points += args[1] ?? 1;
    return false;
  };
  const bot = skilled();
  while (n.general.slot < 0 && n.clock < 300) stepNight(n, ...bot(n), 1 / 60);
  return points / (n.clock - 90);
}

describe.each(PAIRS)("%s, round a walking player", (...pair) => {
  const sums = [0, 0]; // plain, evolved
  const nights = [0, nth("castle")].flatMap((played) =>
    [291, 567].flatMap((ring) =>
      [1, 2, 3, 4].flatMap((seed) => [false, true].map((evolved) => [played, ring, seed, evolved] as const)),
    ),
  ); // one night a test: two under one timeout could run past it on a busy machine
  test.each(nights)("night %i + 1 on ring %i, seed %i, evolved %s", (played, ring, seed, evolved) => {
    sums[Number(evolved)] += walking(pair, evolved, played, ring, seed);
  });
  test("aims at least 1.5x its tier-5 gift's grump points a second", () => {
    expect(sums[1] / sums[0]).toBeGreaterThanOrEqual(1.5);
  });
});
