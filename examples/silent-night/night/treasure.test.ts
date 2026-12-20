import { expect, test } from "vitest";
import { night, stepNight } from "./night";

const DT = 1 / 60;
/** A night past the ornament's hour with nobody about, its ornament sought or not. */
function quiet(sought: boolean) {
  const n = night(7, 300);
  n.horde.alive.fill(0);
  n.horde.count = 0;
  n.spawnIn = n.marchIn = 1e9;
  n.clock = 31;
  n.chimney.delivered = 3; // no house for a while
  n.treasure.sought = sought;
  return n;
}

test("the ornament lies outside the view ahead of him, and walking onto it finds it once", () => {
  const n = quiet(true);
  stepNight(n, 1, 0, DT);
  const { treasure: t, wichtel: w } = n;
  expect(t.lies).toBe(true);
  expect(Math.hypot(t.x - w.x, t.y - w.y)).toBeGreaterThan(300);
  expect(t.x).toBeGreaterThan(w.x); // he walks right
  w.x = t.x;
  w.y = t.y;
  stepNight(n, 0, 0, DT);
  expect([t.found, t.lies]).toEqual([true, false]);
  stepNight(n, 0, 0, DT);
  expect(t.lies).toBe(false);
});

test("left far behind, it lies ahead of him again", () => {
  const n = quiet(true);
  stepNight(n, 1, 0, DT);
  const { treasure: t, wichtel: w } = n;
  w.x = w.prevX = t.x + 2000;
  stepNight(n, 1, 0, DT);
  expect(Math.hypot(t.x - w.x, t.y - w.y)).toBeLessThan(400);
});

test("one the tree already has never shows", () => {
  const n = quiet(false);
  for (let k = 0; k < 60; k++) stepNight(n, 1, 0, DT);
  expect(n.treasure.lies).toBe(false);
});
