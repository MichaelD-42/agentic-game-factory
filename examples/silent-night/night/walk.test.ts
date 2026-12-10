import { expect, test } from "vitest";
import { SPEED, walk, wichtel } from "./walk";

const STEP = 1 / 60;

test("a second of right walks SPEED pixels right and faces right", () => {
  const w = wichtel(0, 0);
  for (let i = 0; i < 60; i++) walk(w, 1, 0, STEP);
  expect(w.x).toBeCloseTo(SPEED);
  expect(w.y).toBe(0);
  expect(w.facing).toBe(1);
});

test("a diagonal is no faster than a straight line", () => {
  const w = wichtel(0, 0);
  walk(w, -1, 1, 1);
  expect(Math.hypot(w.x, w.y)).toBeCloseTo(SPEED);
  expect(w.facing).toBe(-1);
});

test("a half-pushed stick walks at half speed", () => {
  const w = wichtel(0, 0);
  walk(w, 0, 0.5, 1);
  expect(w.y).toBeCloseTo(SPEED / 2);
});

test("a step keeps the previous position for drawing between steps, and standing keeps facing", () => {
  const w = wichtel(10, 20);
  walk(w, -1, 0, STEP);
  expect(w.prevX).toBe(10);
  expect(w.x).toBeLessThan(10);
  walk(w, 0, 0, STEP);
  expect(w.facing).toBe(-1);
});

test("a slight sideways wobble while walking down does not turn the Wichtel", () => {
  const w = wichtel(0, 0);
  walk(w, 0.06, 1, STEP);
  walk(w, -0.06, 1, STEP);
  expect(w.facing).toBe(1);
});

test("on ice he eases to the keys over 0.8 s and slides on 0.3 s after they are released; off ice he stops at once", () => {
  const ice = wichtel(0, 0);
  ice.ice = true;
  for (let i = 0; i < 6; i++) walk(ice, 1, 0, STEP);
  expect(ice.x).toBeLessThan((SPEED * 6 * STEP) / 2); // a slow start
  for (let i = 0; i < 60; i++) walk(ice, 1, 0, STEP);
  for (let i = 0; i < 18; i++) walk(ice, 0, 0, STEP);
  expect(ice.x - ice.prevX).toBeGreaterThan(0); // 0.3 s after the keys, still sliding
  for (let i = 0; i < 60; i++) walk(ice, 0, 0, STEP);
  expect(ice.x - ice.prevX).toBe(0); // stopped within 0.8 s
  const snow = wichtel(0, 0);
  snow.ice = true;
  walk(snow, 1, 0, STEP);
  snow.ice = false; // off the ice
  walk(snow, 1, 0, STEP);
  walk(snow, 0, 0, STEP);
  expect(snow.x - snow.prevX).toBe(0);
});
