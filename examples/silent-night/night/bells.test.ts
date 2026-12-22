import { expect, test } from "vitest";
import { GENERAL, MARCH, NUTCRACKER } from "./horde";
import { night, stepNight } from "./night";
import { TOP } from "./gifts";
import { perks } from "../home/perks";

const STEP = 1 / 60;
const FAR = 2000; // the ring: the night's first Humbugs stay out of the way

test("the jingle bells' ring reaches 8 px further a tier, as the aura's, 72 px at the top tier", () => {
  const n = night(1, FAR, perks(), 2);
  n.tiers.bells = TOP;
  n.safe = 999;
  n.spawnIn = 999;
  n.cookies.wait = 999;
  n.joy = -Infinity;
  const { x, y } = n.wichtel;
  const near = n.horde.spawnAt(x + 70, y); // 70 px off: inside 72 px
  const far = n.horde.spawnAt(x - 86, y); // 86 px off: its 6 px body beyond the 72 px reach
  n.horde.grump[near] = n.horde.grump[far] = 99;
  for (let t = 0; t < 0.6; t += STEP) {
    n.horde.x[near] = x + 70;
    n.horde.x[far] = x - 86;
    stepNight(n, 0, 0, STEP);
  }
  expect(n.horde.grump[near]).toBeLessThan(99);
  expect(n.horde.grump[far]).toBe(99);
});

test("the jingle bells leave a nutcracker on its row's line, and still take its grump points", () => {
  const n = night(1, FAR, perks(), 2);
  n.tiers.bells = 1;
  n.safe = 999;
  n.spawnIn = 999;
  n.cookies.wait = 999;
  n.joy = -Infinity;
  const { x, y } = n.wichtel;
  const soldier = n.horde.spawnAt(x + 20, y + 30, NUTCRACKER, 0, -MARCH); // marching up past him
  n.horde.grump[soldier] = 20;
  let rang = false;
  for (let t = 0; t < 1 && !rang; t += STEP) {
    const grump = n.horde.grump[soldier];
    stepNight(n, 0, 0, STEP);
    rang = n.horde.grump[soldier] < grump;
  }
  expect(rang).toBe(true);
  expect(n.horde.x[soldier]).toBe(x + 20); // its line, not pushed out
});

test("the jingle bells are in the pool only once Eetu is freed by a second won night", () => {
  expect(night(1, FAR, perks(), 1).pool).not.toContain("bells");
  expect(night(1, FAR, perks(), 2).pool).toContain("bells");
});

test("the jingle bells ring every 1.5 s: each grump within 48 px is pushed back 15 px and loses 4 grump points a tier, less one", () => {
  const n = night(1, FAR, perks(), 2);
  n.tiers.bells = 2;
  n.safe = 999;
  n.spawnIn = 999;
  n.cookies.wait = 999; // only the bells work here
  n.joy = -Infinity;
  const { x, y } = n.wichtel;
  const near = n.horde.spawnAt(x + 30, y); // walking in, inside the ring
  const far = n.horde.spawnAt(x - 70, y); // walking in, outside it
  n.horde.grump[near] = n.horde.grump[far] = 20;
  const rings: number[] = [];
  let pushed = 0;
  for (let t = 0; t < 3.2; t += STEP) {
    if (n.horde.x[near] - x < 20) n.horde.x[near] = x + 30; // back in the ring, never touching him
    n.horde.x[far] = x - 70;
    const before = n.horde.x[near];
    const grump = n.horde.grump[near];
    stepNight(n, 0, 0, STEP);
    if (n.horde.grump[near] < grump) {
      rings.push(n.clock);
      pushed = n.horde.x[near] - before;
    }
  }
  expect(rings).toHaveLength(2);
  expect(rings[1] - rings[0]).toBeCloseTo(1.5, 1);
  expect(n.horde.grump[near]).toBe(20 - 2 * (2 * 4 - 1));
  expect(n.horde.grump[far]).toBe(20);
  expect(pushed).toBeGreaterThan(15 - 1); // pushed out, less the step's waddle in
});

test("Sleigh bells: the ring reaches 1.5x as far and pushes each grump 24 px", () => {
  const n = night(1, FAR, perks(), 2);
  n.tiers.bells = TOP;
  n.tiers.power = TOP;
  n.tiers.sleigh = 1;
  n.safe = 999;
  n.spawnIn = 999;
  n.cookies.wait = 999;
  n.joy = -Infinity;
  const { x, y } = n.wichtel;
  const out = n.horde.spawnAt(x + 100, y); // beyond the top tier's 72 px, inside 108
  const past = n.horde.spawnAt(x - 120, y); // beyond 108 px, its 6 px body too
  n.horde.grump[out] = n.horde.grump[past] = 99;
  let pushed = 0;
  for (let t = 0; t < 0.6; t += STEP) {
    n.horde.x[past] = x - 120;
    const before = n.horde.x[out];
    const grump = n.horde.grump[out];
    stepNight(n, 0, 0, STEP);
    if (n.horde.grump[out] < grump) pushed = n.horde.x[out] - before;
  }
  expect(n.horde.grump[out]).toBeLessThan(99);
  expect(n.horde.grump[past]).toBe(99);
  expect(pushed).toBeGreaterThan(24 - 1); // less the step's waddle in
});

test("Sleigh bells flash no grump white but a boss, where the plain bells flash each", () => {
  const flashes = (sleigh: number) => {
    const n = night(1, FAR, perks(), 2);
    n.tiers.bells = TOP;
    n.tiers.sleigh = sleigh;
    const { x, y } = n.wichtel;
    const slots = [n.horde.spawnAt(x + 40, y), n.horde.spawnAt(x - 40, y)];
    n.horde.kind[slots[1]] = GENERAL;
    n.horde.grump.fill(999);
    n.bells.step(n.wichtel, n.horde, n.dropped, n.tiers, 1);
    return slots.map((i) => [n.horde.flash[i] > 0, n.horde.grump[i]]);
  };
  expect(flashes(0)).toEqual([
    [true, 980],
    [true, 980],
  ]);
  expect(flashes(1)).toEqual([
    [false, 980],
    [true, 980],
  ]);
});
