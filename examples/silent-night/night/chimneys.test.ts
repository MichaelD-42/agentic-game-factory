import { expect, test } from "vitest";
import { Chimney, DELIVERIES, FIRST, GAP, GRAB, HOLD, REACH, SPREAD } from "./chimneys";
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

/** Walks the Wichtel into the lit chimney's sleigh for one step, so he carries its gift. */
function fetch(c: Chimney, clock: number) {
  return run(c, wichtel(c.sleighX, c.sleighY), clock, STEP);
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

test("the sleigh lights with the hut, on the far side of the Wichtel, just outside the view", () => {
  const c = new Chimney();
  const w = wichtel(0, 0);
  run(c, w, 0, FIRST + 0.1);
  const d = Math.hypot(c.sleighX - w.x, c.sleighY - w.y);
  expect(d).toBeGreaterThanOrEqual(RING);
  expect(d).toBeLessThanOrEqual(RING + SPREAD);
  const hut = Math.atan2(c.y - w.y, c.x - w.x);
  const sleigh = Math.atan2(c.sleighY - w.y, c.sleighX - w.x);
  expect(Math.abs(Math.cos(hut - sleigh) + 1)).toBeLessThan(1e-6); // half a turn apart
  expect(c.carrying).toBe(false);
});

test("without the gift, standing in the lit chimney delivers nothing", () => {
  const c = new Chimney();
  const clock = run(c, wichtel(0, 0), 0, FIRST + 0.1);
  run(c, wichtel(c.x, c.y), clock, HOLD + 1);
  expect(c.delivered).toBe(0);
  expect(c.lit).toBe(true);
});

test("walking within reach of the sleigh picks up its gift; a step further off does not", () => {
  const c = new Chimney();
  let clock = run(c, wichtel(0, 0), 0, FIRST + 0.1);
  clock = run(c, wichtel(c.sleighX + GRAB + 1, c.sleighY), clock, 1);
  expect(c.carrying).toBe(false);
  run(c, wichtel(c.sleighX + GRAB - 1, c.sleighY), clock, STEP);
  expect(c.carrying).toBe(true);
});

test("a delivery uses up the carried gift", () => {
  const c = new Chimney();
  const clock = fetch(c, run(c, wichtel(0, 0), 0, FIRST + 0.1));
  run(c, wichtel(c.x, c.y), clock, HOLD + 0.1);
  expect(c.delivered).toBe(1);
  expect(c.carrying).toBe(false);
});

test("standing at the edge of the lit chimney's ring for two seconds delivers, a moment less does not", () => {
  const c = new Chimney();
  const clock = fetch(c, run(c, wichtel(0, 0), 0, FIRST + 0.1));
  const w = wichtel(c.x + REACH - 1, c.y);
  run(c, w, clock, HOLD - 0.1);
  expect(c.delivered).toBe(0);
  run(c, w, clock + HOLD - 0.1, 0.2);
  expect(c.delivered).toBe(1);
  expect(c.lit).toBe(false);
});

test("the ring is half as tall as wide, as drawn on the snow: just above it does not count", () => {
  const c = new Chimney();
  const clock = fetch(c, run(c, wichtel(0, 0), 0, FIRST + 0.1));
  run(c, wichtel(c.x, c.y - REACH / 2 - 1), clock, HOLD + 0.1);
  expect(c.delivered).toBe(0);
});

test("stepping out of the chimney starts the two seconds again", () => {
  const c = new Chimney();
  const clock = fetch(c, run(c, wichtel(0, 0), 0, FIRST + 0.1));
  run(c, wichtel(c.x, c.y), clock, HOLD - 0.2);
  run(c, wichtel(c.x + REACH + 5, c.y), clock + HOLD, 0.1);
  run(c, wichtel(c.x, c.y), clock + HOLD + 0.1, HOLD - 0.2);
  expect(c.delivered).toBe(0);
});

test("after a delivery the next chimney lights GAP s after the last lit, or at once if that has passed, with nothing held", () => {
  const c = new Chimney();
  let clock = fetch(c, run(c, wichtel(0, 0), 0, FIRST + 0.1));
  clock = run(c, wichtel(c.x, c.y), clock, HOLD + 0.1);
  run(c, wichtel(0, 0), clock, FIRST + GAP[0] - clock - 0.2);
  expect(c.lit).toBe(false);
  run(c, wichtel(0, 0), FIRST + GAP[0] - 0.2, GAP[1] - GAP[0] + 0.4);
  expect(c.lit).toBe(true);
  // Delivered late, past 2:15: the very next step lights the next hut.
  clock = fetch(c, 200);
  const w = wichtel(c.x, c.y);
  const rand = random(2);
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
    if (c.lit) clock = run(c, wichtel(c.x, c.y), fetch(c, clock), HOLD + 0.1);
  }
  expect(c.delivered).toBe(DELIVERIES);
  run(c, wichtel(0, 0), clock, 120);
  expect(c.lit).toBe(false);
});

test("every house delivered to keeps its place, and no later house or sleigh lights within 64 px of one", () => {
  for (let seed = 1; seed <= 200; seed++) {
    const c = new Chimney();
    const rand = random(seed);
    const w = wichtel(0, 0);
    const done: [number, number][] = [];
    for (let k = 0; k < DELIVERIES; k++) {
      c.step(w, 1000, RING, rand, STEP); // long past every minute: the next lights at once
      for (const [x, y] of done) {
        expect(Math.hypot(c.x - x, c.y - y)).toBeGreaterThanOrEqual(64);
        expect(Math.hypot(c.sleighX - x, c.sleighY - y)).toBeGreaterThanOrEqual(64);
      }
      done.push([c.x, c.y]);
      c.carrying = true;
      const at = wichtel(c.x, c.y);
      while (c.lit) c.step(at, 1000, RING, rand, STEP);
      expect(done).toEqual(done.map((_, i) => [c.doneX[i], c.doneY[i]]));
    }
  }
});

test("each next house lights GAP s after the last, a different time each night", () => {
  const lastLit = (seed: number) => {
    const c = new Chimney(seed);
    const rand = random(seed);
    const lit: number[] = [];
    for (let clock = 0; lit.length < DELIVERIES; clock += STEP) {
      const was = c.lit;
      c.step(wichtel(c.x, c.y), clock, RING, rand, STEP);
      if (c.lit && !was) lit.push(clock);
      if (c.lit) c.carrying = true; // he walks straight in with the gift
    }
    for (let k = 1; k < DELIVERIES; k++) {
      expect(lit[k] - lit[k - 1]).toBeGreaterThanOrEqual(GAP[0] - 1);
      expect(lit[k] - lit[k - 1]).toBeLessThanOrEqual(GAP[1] + 1);
    }
    return lit.at(-1) ?? 0;
  };
  const last = [1, 2, 3, 4, 5, 6].map(lastLit);
  expect(Math.max(...last) - Math.min(...last)).toBeGreaterThan(20); // s: the boss wakes at a different time
});

test("a new player's first gift ends the wait for more grumps, and no later night has one", () => {
  const c = new Chimney();
  expect(c.first).toBe(false);
  c.first = true;
  const clock = run(c, wichtel(0, 0), 0, FIRST + 5);
  expect(c.first).toBe(true);
  fetch(c, clock);
  expect(c.first).toBe(false);
});
