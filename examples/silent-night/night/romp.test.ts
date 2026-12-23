import { expect, test } from "vitest";
import { GENERAL } from "./horde";
import { night, stepNight, type Night } from "./night";
import { BALL, BOUNCE, GIANT, LASTS } from "./romp";

const STEP = 1 / 60;

/** An empty night whose Wichtel has just picked up the gift after `delivered` presents, with `kind` on his way. */
function carrying(delivered = 1, kind?: number, seed = 3) {
  const n = night(seed, 291);
  n.horde.alive.fill(0);
  n.spawnIn = n.marchIn = n.cookies.wait = Infinity;
  n.joy = -Infinity;
  n.finds.step = () => 0;
  n.sled.step = () => {};
  n.chimney.delivered = delivered;
  n.clock = 200;
  for (let k = 0; k < 3; k++) stepNight(n, 0, 0, STEP);
  const { wichtel: w, chimney: c } = n;
  [w.x, w.y] = [w.prevX, w.prevY] = [c.sleighX, c.sleighY];
  for (let k = 0; k < 2; k++) stepNight(n, 0, 0, STEP); // he takes the gift, and the toy is put out
  if (kind !== undefined) n.romp.kind = kind;
  return n;
}
const run = (n: Night, seconds: number, mx = 0, my = 0) => {
  for (let t = 0; t < seconds; t += STEP) stepNight(n, mx, my, STEP);
};
const start = (n: Night) => {
  const { wichtel: w, romp: r } = n;
  [w.x, w.y] = [w.prevX, w.prevY] = [r.x, r.y];
  stepNight(n, 0, 0, STEP);
};
const beside = (n: Night, dx: number, kind?: number) => n.horde.spawnAt(n.wichtel.x + dx, n.wichtel.y, kind);

test("one of the three toys stands on the way to every hut after the first, each once a night", () => {
  expect(carrying(0).romp.stands).toBe(false);
  for (const seed of [1, 2, 3, 4]) {
    const kinds = [1, 2, 3].map((delivered) => {
      const { romp: r } = carrying(delivered, undefined, seed);
      expect(r.stands).toBe(true);
      return r.kind;
    });
    expect(kinds.sort((a, b) => a - b)).toEqual([GIANT, BALL, BOUNCE]);
  }
});

test("a toy he leaves is gone with the delivery", () => {
  const n = carrying();
  n.chimney.delivered++;
  n.chimney.carrying = n.chimney.lit = false;
  n.clock = 0;
  stepNight(n, 0, 0, STEP);
  expect(n.romp.stands).toBe(false);
});

test("the giant bowls over every grump at his feet but the boss, loses no mug, and is small again after 6 s", () => {
  const n = carrying(1, GIANT);
  start(n);
  expect(n.romp.giant).toBe(true);
  const near = beside(n, 24);
  const boss = beside(n, -20, GENERAL);
  const full = n.horde.grump[boss];
  const far = beside(n, 200);
  run(n, 0.1);
  expect(n.horde.grumpy(near)).toBe(false);
  expect(n.sled.tumbles[near]).toBeGreaterThan(0);
  expect([n.horde.grumpy(far), n.horde.grump[boss]]).toEqual([true, full]);
  n.horde.alive[boss] = 0;
  run(n, LASTS[GIANT]);
  expect([n.romp.giant, n.romp.left, n.cocoa]).toEqual([false, 0, n.mugs]);
});

test("the snowball grows as he rolls it, picks up the grumps in its way, and lets them all go when it bursts", () => {
  const n = carrying(1, BALL);
  start(n);
  const small = n.romp.size;
  run(n, 0.3, 1, 0); // it comes round to where he walks
  const stuck = [40, 60, 80].map((dx) => beside(n, dx));
  run(n, 2.2, 1, 0);
  const { romp: r, horde } = n;
  expect(r.size).toBeGreaterThan(small + 5);
  expect(r.held).toBe(3);
  for (const i of stuck) {
    expect(horde.grumpy(i)).toBe(false);
    expect(Math.hypot(horde.x[i] - r.ballX, horde.y[i] - r.ballY)).toBeLessThan(r.size + 1);
  }
  run(n, r.left + 0.05, 1, 0);
  expect([r.left, r.held, n.cocoa]).toEqual([0, 0, n.mugs]);
  for (const i of stuck) expect(n.sled.tumbles[i]).toBeGreaterThan(0);
});

test("the ball lies still while he stands, and holds only so many", () => {
  const n = carrying(1, BALL);
  start(n);
  const { size } = n.romp;
  run(n, 1);
  expect(n.romp.size).toBeCloseTo(size, 5);
  for (let k = 0; k < 40; k++) n.horde.spawnAt(n.romp.ballX, n.romp.ballY);
  run(n, 0.1);
  expect(n.romp.held).toBeLessThanOrEqual(16);
  expect(n.horde.about(0)).toBe(0); // the others are bowled over
});

test("the bounce carries him through the air over the grumps", () => {
  const n = carrying(1, BOUNCE);
  start(n);
  const { wichtel: w } = n;
  const under = beside(n, 4);
  const from = [w.x, w.y];
  run(n, LASTS[BOUNCE] / 2);
  expect(n.romp.up).toBeGreaterThan(50);
  expect(n.horde.grumpy(under)).toBe(true); // he is far above it
  run(n, LASTS[BOUNCE] / 2 + 0.05);
  expect(Math.hypot(w.x - from[0], w.y - from[1])).toBeGreaterThan(150);
  expect([n.romp.up, n.romp.landings, n.cocoa]).toEqual([0, 1, n.mugs]);
});

test("a landing calms the grumps within its reach and no others", () => {
  const n = carrying(1, BOUNCE);
  start(n);
  run(n, LASTS[BOUNCE] - 0.05);
  const [near, far] = [beside(n, 60), beside(n, 180)];
  run(n, 0.1);
  expect([n.horde.grumpy(near), n.horde.grumpy(far)]).toEqual([false, true]);
});
