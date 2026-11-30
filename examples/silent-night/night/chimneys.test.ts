import { expect, test } from "vitest";
import { Chimney, DELIVERIES, FIRST, HOLD, REACH, SPREAD } from "./chimneys";
import { random } from "./random";
import { wichtel, type Wichtel } from "./walk";

const STEP = 1 / 60;
const RING = 291; // px: just outside a 480x270 view, as the night passes it

/** Runs the chimney for s seconds from clock, the Wichtel at w; returns the clock it reached. */
function run(c: Chimney, w: Wichtel, clock: number, s: number) {
  const rand = random(1);
  for (let t = 0; t < s; t += STEP) c.step(w, (clock += STEP), RING, rand, STEP);
  return clock;
}

test("no chimney is lit before 0:15; then one lights just outside the view", () => {
  const c = new Chimney();
  const w = wichtel(0, 0);
  run(c, w, 0, FIRST - 0.1);
  expect(c.lit).toBe(false);
  run(c, w, FIRST - 0.1, 0.2);
  expect(c.lit).toBe(true);
  const d = Math.hypot(c.x - w.x, c.y - w.y);
  expect(d).toBeGreaterThanOrEqual(RING);
  expect(d).toBeLessThanOrEqual(RING + SPREAD);
});

test("standing at the edge of the lit chimney's ring for two seconds delivers, a moment less does not", () => {
  const c = new Chimney();
  const clock = run(c, wichtel(0, 0), 0, FIRST + 0.1);
  const w = wichtel(c.x + REACH - 1, c.y);
  run(c, w, clock, HOLD - 0.1);
  expect(c.delivered).toBe(0);
  run(c, w, clock + HOLD - 0.1, 0.2);
  expect(c.delivered).toBe(1);
  expect(c.lit).toBe(false);
});

test("the ring is half as tall as wide, as drawn on the snow: just above it does not count", () => {
  const c = new Chimney();
  const clock = run(c, wichtel(0, 0), 0, FIRST + 0.1);
  run(c, wichtel(c.x, c.y - REACH / 2 - 1), clock, HOLD + 0.1);
  expect(c.delivered).toBe(0);
});

test("stepping out of the chimney starts the two seconds again", () => {
  const c = new Chimney();
  const clock = run(c, wichtel(0, 0), 0, FIRST + 0.1);
  run(c, wichtel(c.x, c.y), clock, HOLD - 0.2);
  run(c, wichtel(c.x + 30, c.y), clock + HOLD, 0.1);
  run(c, wichtel(c.x, c.y), clock + HOLD + 0.1, HOLD - 0.2);
  expect(c.delivered).toBe(0);
});

test("after a delivery the next chimney lights at the next minute's 0:15, or at once if that has passed, with nothing held", () => {
  const c = new Chimney();
  let clock = run(c, wichtel(0, 0), 0, FIRST + 0.1);
  clock = run(c, wichtel(c.x, c.y), clock, HOLD + 0.1);
  run(c, wichtel(0, 0), clock, 60 + FIRST - clock - 0.2);
  expect(c.lit).toBe(false);
  run(c, wichtel(0, 0), 60 + FIRST - 0.2, 0.3);
  expect(c.lit).toBe(true);
  // Delivered late, past 2:15: the very next step lights the next hut.
  const w = wichtel(c.x, c.y);
  const rand = random(2);
  clock = 200;
  while (c.delivered === 1) c.step(w, (clock += STEP), RING, rand, STEP);
  c.step(w, clock + STEP, RING, rand, STEP);
  expect(c.lit).toBe(true);
  expect(c.held).toBe(0); // or the new hut's warm bar shows full for a frame
});

test("after four deliveries no chimney lights", () => {
  const c = new Chimney();
  let clock = 0;
  while (c.delivered < DELIVERIES && clock < 600) {
    clock = run(c, wichtel(0, 0), clock, 1);
    if (c.lit) clock = run(c, wichtel(c.x, c.y), clock, HOLD + 0.1);
  }
  expect(c.delivered).toBe(DELIVERIES);
  run(c, wichtel(0, 0), clock, 120);
  expect(c.lit).toBe(false);
});
