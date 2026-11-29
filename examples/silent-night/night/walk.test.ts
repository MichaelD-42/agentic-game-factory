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
