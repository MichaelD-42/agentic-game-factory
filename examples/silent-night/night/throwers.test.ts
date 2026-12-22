import { expect, test } from "vitest";
import { GRUMP, Horde, SNOWBALLER, SPEED, THROW } from "./horde";
import { AIR, EVERY, SIZE, WINDUP } from "./throwers";
import { BODY } from "./bump";
import { Lobs } from "./lobs";
import { wichtel } from "./walk";
import { COCOA, byBoss, night, stepNight, type Night } from "./night";
import { perks } from "../home/perks";
import { nth } from "../home/nights";

const STEP = 1 / 60;

test("a snowball grump walks in like a Humbug, as tough, and stops 100 px from the Wichtel", () => {
  const horde = new Horde();
  const i = horde.spawnAt(200, 0, SNOWBALLER);
  expect(horde.grump[i]).toBe(GRUMP);
  horde.step(0, 0, STEP, 1000, Math.random);
  expect(200 - horde.x[i]).toBeCloseTo(SPEED * STEP, 3);
  for (let t = 0; t < 5; t += STEP) horde.step(0, 0, STEP, 1000, Math.random);
  expect(horde.x[i]).toBeGreaterThan(THROW - 1);
  expect(horde.x[i]).toBeLessThan(THROW + 1);
});

/** The lake with one snowball grump standing `away` px right of a still Wichtel, nothing else about. */
function lake(away: number) {
  const n = night(1, 2000, perks(), 2, nth("lake"));
  n.horde.alive.fill(0);
  n.horde.count = 0;
  n.joy = -Infinity;
  n.spawnIn = n.marchIn = Infinity;
  n.cookies.wait = Infinity; // or he is calmed before he throws
  const i = n.horde.spawnAt(n.wichtel.x + away, n.wichtel.y, SNOWBALLER);
  return { n, i };
}

/** Steps `n` for `s` seconds with the Wichtel standing; the clock of every throw. */
function throws(n: Night, s: number) {
  const at: number[] = [];
  for (let t = 0; t < s; t += STEP) {
    const lobbed = n.throwers.lobs.land.filter((l) => l > 0).length;
    stepNight(n, 0, 0, STEP);
    if (n.throwers.lobs.land.filter((l) => l > 0).length > lobbed) at.push(n.clock);
  }
  return at;
}

test("standing, he winds up for 0.5 s and lobs a snowball every 3 s at where the Wichtel stands", () => {
  const { n } = lake(THROW);
  n.safe = 1e9;
  const at = throws(n, 7);
  expect(at).toHaveLength(3);
  expect(at[0]).toBeCloseTo(WINDUP, 1);
  expect(at[1] - at[0]).toBeCloseTo(EVERY, 1);
  const { lobs } = n.throwers;
  const k = lobs.land.findIndex((l) => l > 0);
  expect([lobs.toX[k], lobs.toY[k]]).toEqual([n.wichtel.x, n.wichtel.y]);
});

test("a snowball that lands on him costs one mug; one he walks away from costs none", () => {
  const still = lake(THROW).n;
  throws(still, 2);
  expect(still.cocoa).toBe(COCOA - 1);
  const walking = lake(THROW).n;
  for (let t = 0; t < 2; t += STEP) stepNight(walking, 0, 1, STEP);
  expect(walking.cocoa).toBe(COCOA);
});

test("a snowball thrown on the step another lands does not strike in its place", () => {
  const lobs = new Lobs(2, AIR, SIZE);
  const w = wichtel(0, 0);
  lobs.lob(100, 0, 50, 0, 0); // lands 50 px off the Wichtel
  lobs.step(AIR);
  lobs.lob(100, 0, w.x, w.y, 0); // thrown at him on that same step
  expect(lobs.strike(w, BODY)).toBe(false);
});

test("a snowball grump's hit before the boss wakes is not the boss's", () => {
  const { n } = lake(THROW);
  throws(n, 2);
  expect(n.cocoa).toBe(COCOA - 1);
  expect(n.general.slot).toBe(-1);
  expect(byBoss(n)).toBe(false);
});
