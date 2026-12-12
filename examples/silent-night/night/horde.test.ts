import { expect, test } from "vitest";
import { Horde, KEY, MARCH, MAX, NUTCRACKER, NUT_GRUMP, RADIUS, SPEED, WOUND } from "./horde";
import { random } from "./random";

const RING = 300;
const STEP = 1 / 60;

test("a Humbug spawns on the ring around the Wichtel, outside the view", () => {
  const horde = new Horde();
  horde.spawn(100, 50, RING, random(1));
  expect(Math.hypot(horde.x[0] - 100, horde.y[0] - 50)).toBeCloseTo(RING, 0);
  expect(horde.count).toBe(1);
});

test("a Humbug waddles straight at the Wichtel at SPEED", () => {
  const horde = new Horde();
  horde.spawnAt(100, 0);
  horde.step(0, 0, 1, RING, random(1));
  expect(horde.x[0]).toBeCloseTo(100 - SPEED);
  expect(horde.y[0]).toBeCloseTo(0);
});

test("the pool never holds more than MAX", () => {
  const horde = new Horde();
  const rand = random(2);
  for (let i = 0; i < MAX + 10; i++) horde.spawn(0, 0, RING, rand);
  expect(horde.count).toBe(MAX);
  expect(horde.spawn(0, 0, RING, rand)).toBe(-1);
});

test("a crowd pushes apart, so many Humbugs never stack into one", () => {
  const horde = new Horde();
  horde.spawnAt(50, 50);
  horde.spawnAt(50, 50.5);
  for (let i = 0; i < 60; i++) horde.step(50, 200, STEP, RING, random(3));
  expect(Math.hypot(horde.x[0] - horde.x[1], horde.y[0] - horde.y[1])).toBeGreaterThan(RADIUS * 1.5);
});

test("a Humbug left far behind moves to the ring ahead", () => {
  const horde = new Horde();
  horde.spawnAt(3 * RING, 0);
  horde.step(0, 0, STEP, RING, random(4));
  expect(Math.hypot(horde.x[0], horde.y[0])).toBeCloseTo(RING, 0);
});

test("a grumpy nutcracker marches its line and ignores the Wichtel", () => {
  const horde = new Horde();
  horde.spawnAt(0, 0, NUTCRACKER, MARCH, 0);
  for (let t = 0; t < 1; t += STEP) horde.step(0, 100, STEP, RING, random(1));
  expect(horde.x[0]).toBeCloseTo(MARCH, 0);
  expect(horde.y[0]).toBeCloseTo(0);
});

test("a nutcracker far past the Wichtel frees its slot", () => {
  const horde = new Horde();
  horde.spawnAt(2 * 100 + 50, 0, NUTCRACKER, MARCH, 0);
  horde.step(0, 0, STEP, 100, random(1));
  expect(horde.alive[0]).toBe(0);
  expect(horde.count).toBe(0);
});

test("three plain cookie hits calm a nutcracker", () => {
  const horde = new Horde();
  horde.spawnAt(0, 0, NUTCRACKER, MARCH, 0);
  expect(horde.full[0]).toBe(NUT_GRUMP);
  expect(horde.hit(0, 2)).toBe(false);
  expect(horde.hit(0, 2)).toBe(false);
  expect(horde.hit(0, 2)).toBe(true);
});

/** Steps a horde whose Wichtel and ring are far away for `s` seconds; returns soldier i's x. */
function march(horde: Horde, i: number, s: number) {
  for (let t = 0; t < s - 1e-9; t += STEP) horde.step(1e6, 1e6, STEP, 1e9, random(1));
  return horde.x[i];
}

test("a wind-up soldier marches 2 s, stands 1.5 s while its key turns, and marches again", () => {
  const horde = new Horde();
  horde.wound = true;
  const i = horde.spawnAt(0, 0, NUTCRACKER, MARCH, 0);
  expect(march(horde, i, 1.9)).toBeCloseTo(1.9 * MARCH, 0);
  expect(horde.turning(i)).toBe(false);
  const stopped = march(horde, i, 0.2);
  expect(horde.turning(i)).toBe(true);
  expect(march(horde, i, 1.3)).toBe(stopped);
  expect(horde.turning(i)).toBe(true);
  expect(march(horde, i, 0.2)).toBeGreaterThan(stopped);
  expect(horde.turning(i)).toBe(false);
});

test("a night 1 nutcracker never stops", () => {
  const horde = new Horde();
  const i = horde.spawnAt(0, 0, NUTCRACKER, MARCH, 0);
  expect(march(horde, i, 3)).toBeCloseTo(3 * MARCH, 0);
  expect(horde.turning(i)).toBe(false);
});

test("a Guard marches its line, and each time its key stops turning it turns to march at the Wichtel", () => {
  const horde = new Horde();
  horde.wound = horde.crowned = true;
  const i = horde.spawnAt(0, 0, NUTCRACKER, MARCH, 0);
  const step = (s: number, tx: number, ty: number) => {
    for (let t = 0; t < s - 1e-9; t += STEP) horde.step(tx, ty, STEP, 1e9, random(1));
  };
  step(WOUND + KEY - 0.1, 0, 300); // along its line, the Wichtel below it
  expect([horde.vx[i], horde.vy[i]]).toEqual([MARCH, 0]);
  step(0.2, 0, 300);
  expect(horde.vx[i]).toBeCloseTo((-WOUND * MARCH * MARCH) / Math.hypot(WOUND * MARCH, 300), 0); // towards (0, 300)
  expect(horde.vy[i]).toBeGreaterThan(0.9 * MARCH);
  step(WOUND + KEY, 1e5, horde.y[i]); // the Wichtel steps far right of it, level with it
  expect(horde.vx[i]).toBeCloseTo(MARCH, 0);
  expect(horde.vy[i]).toBeCloseTo(0, 0);
});

test("a plain wind-up soldier keeps its line after its key stops", () => {
  const horde = new Horde();
  horde.wound = true;
  const i = horde.spawnAt(0, 0, NUTCRACKER, MARCH, 0);
  for (let t = 0; t < 2 * (WOUND + KEY); t += STEP) horde.step(0, 300, STEP, 1e9, random(1));
  expect([horde.vx[i], horde.vy[i]]).toEqual([MARCH, 0]);
});
