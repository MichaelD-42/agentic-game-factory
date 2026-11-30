import { expect, test } from "vitest";
import { Horde, MARCH, MAX, NUTCRACKER, NUT_GRUMP, RADIUS, SPEED } from "./horde";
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
  expect(horde.spawn(0, 0, RING, rand)).toBe(false);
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
  expect(horde.full(0)).toBe(NUT_GRUMP);
  expect(horde.hit(0, 2)).toBe(false);
  expect(horde.hit(0, 2)).toBe(false);
  expect(horde.hit(0, 2)).toBe(true);
});
