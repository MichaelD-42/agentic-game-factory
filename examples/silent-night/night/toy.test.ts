import { expect, test } from "vitest";
import { night, stepNight } from "./night";
import { perks } from "../home/perks";

const STEP = 1 / 60;
const FAR = 2000; // the ring: the night's first Humbugs stay out of the way

test("the wind-up toy is in the pool only once Tähti is freed by a fourth won night", () => {
  expect(night(1, FAR, perks(), 3).pool).not.toContain("toy");
  expect(night(1, FAR, perks(), 4).pool).toContain("toy");
});

/** A night with only the wind-up toy at `tier` at work. */
function wound(tier: number) {
  const n = night(1, FAR, perks(), 4);
  n.tiers.toy = tier;
  n.safe = 999;
  n.spawnIn = 999;
  n.cookies.wait = 999;
  n.joy = -Infinity;
  return n;
}

/** At `tier`, held grumps: the nearest, one beside it and a far one; returns the times the nearest was popped on, and the horde. */
function pops(tier: number) {
  const n = wound(tier);
  const { x, y } = n.wichtel;
  const spots: [number, number][] = [
    [50, 0], // the nearest
    [50, 16], // beside it
    [-90, 0], // farther, the other way
  ];
  const slots = spots.map(([dx, dy]) => n.horde.spawnAt(x + dx, y + dy));
  for (const i of slots) n.horde.grump[i] = 250;
  const at: number[] = [];
  for (let t = 0; t < 6; t += STEP) {
    slots.forEach((i, k) => {
      n.horde.x[i] = x + spots[k][0]; // held where they stand
      n.horde.y[i] = y + spots[k][1];
    });
    const grump = n.horde.grump[slots[0]];
    stepNight(n, 0, 0, STEP);
    if (n.horde.grump[slots[0]] < grump) at.push(n.clock);
  }
  return { at, grump: slots.map((i) => n.horde.grump[i]) };
}

test("every 3 s a toy soldier walks to the nearest grump and pops on it alone, 20 grump points a tier", () => {
  const { at, grump } = pops(1);
  expect(at).toHaveLength(2);
  expect(at[1] - at[0]).toBeCloseTo(3, 1);
  expect(grump).toEqual([250 - 2 * 20, 250, 250]); // the grump beside it keeps its points
});

test("a higher tier pops harder, still every 3 s", () => {
  const { at, grump } = pops(3);
  expect(at).toHaveLength(2);
  expect(at[1] - at[0]).toBeCloseTo(3, 1);
  expect(grump[0]).toBe(250 - 2 * 3 * 20);
});

test("the wind-up toy calms a Humbug walking in at him", () => {
  const n = wound(1);
  const i = n.horde.spawnAt(n.wichtel.x + 120, n.wichtel.y + 40);
  for (let t = 0; t < 4 && n.horde.grumpy(i); t += STEP) stepNight(n, 0, 0, STEP);
  expect(n.horde.grumpy(i)).toBe(false);
});

test("Toy parade: three toys leave at once, each for its own grump, nearest first, each 14 grump points a tier", () => {
  const n = wound(5);
  n.tiers.count = 5;
  n.tiers.parade = 1;
  const { x, y } = n.wichtel;
  const spots: [number, number][] = [
    [40, 0],
    [0, -60],
    [-80, 0],
    [0, 120], // the fourth nearest: no toy for it
  ];
  const slots = spots.map(([dx, dy]) => n.horde.spawnAt(x + dx, y + dy));
  n.horde.grump.fill(999, slots[0], slots[3] + 1);
  let most = 0;
  for (let t = 0; t < 2; t += STEP) {
    slots.forEach((i, k) => ([n.horde.x[i], n.horde.y[i]] = [x + spots[k][0], y + spots[k][1]]));
    stepNight(n, 0, 0, STEP);
    most = Math.max(most, Array.from(n.toy.out as ArrayLike<number>).filter((out) => out >= 0).length);
  }
  expect(most).toBe(3);
  expect(slots.map((i) => n.horde.grump[i])).toEqual([999 - 70, 999 - 70, 999 - 70, 999]);
});
