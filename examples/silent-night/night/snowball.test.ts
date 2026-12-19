import { expect, test } from "vitest";
import { night, stepNight } from "./night";
import { TOP } from "./gifts";
import { perks } from "../home/perks";

const STEP = 1 / 60;
const FAR = 2000; // the ring: the night's first Humbugs stay out of the way

test("Snowball fight: each lob is three snowballs, each at its own grump, nearest first, each 4 grump points a tier", () => {
  const n = night(1, FAR, perks(), 1);
  n.tiers.hug = TOP;
  n.tiers.count = TOP;
  n.tiers.fight = 1;
  n.safe = 999;
  n.spawnIn = 999;
  n.joy = -Infinity;
  const { x, y } = n.wichtel;
  const spots: [number, number][] = [
    [60, 0],
    [0, -80],
    [-100, 0],
    [0, 140], // the fourth nearest: no snowball for it
  ];
  const slots = spots.map(([dx, dy]) => n.horde.spawnAt(x + dx, y + dy));
  n.horde.grump.fill(999, slots[0], slots[3] + 1);
  for (let t = 0; t < 1.2; t += STEP) {
    n.cookies.wait = 999; // only the snowballs work here
    slots.forEach((i, k) => ([n.horde.x[i], n.horde.y[i]] = [x + spots[k][0], y + spots[k][1]]));
    stepNight(n, 0, 0, STEP);
  }
  expect(slots.map((i) => n.horde.grump[i])).toEqual([999 - 20, 999 - 20, 999 - 20, 999]);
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
    for (let i = first; i <= far; i++) n.horde.x[i] = x + (n.hug.out[0] < 0 ? 80 : 40);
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
    const out = n.hug.out[0];
    stepNight(n, 0, 0, STEP);
    if (out < 0 && n.hug.out[0] >= 0) throws.push(n.clock);
  }
  expect(throws[1] - throws[0]).toBeCloseTo(2, 1);
});

test("Snowball fight taken mid-lob: the one snowball that flew is the one that bursts, the next lob's three all do", () => {
  const n = night(1, FAR, perks(), 1);
  n.tiers.hug = TOP;
  n.horde.grump[n.horde.spawnAt(n.wichtel.x + 60, n.wichtel.y)] = 9999;
  const step = () => n.hug.step(n.wichtel, n.horde, n.dropped, n.tiers, STEP);
  const land = () => {
    do step();
    while (n.hug.since > 0);
  };
  while (n.hug.out[0] < 0) step();
  n.tiers.fight = 1;
  land();
  expect(n.hug.landed).toBe(1);
  land();
  expect(n.hug.landed).toBe(3);
});
