import { expect, test } from "vitest";
import { GENERAL } from "./horde";
import { COCOA, night, stepNight, type Night } from "./night";
import { RIDE } from "./sled";

const STEP = 1 / 60;

/** An empty night, one present delivered and the second sleigh just lit. */
function second(played = 0) {
  const n = night(3, 291, undefined, 0, played);
  n.horde.alive.fill(0);
  n.spawnIn = n.marchIn = n.cookies.wait = Infinity;
  n.joy = -Infinity;
  n.finds.step = () => 0;
  n.chimney.delivered = 1;
  n.clock = 200; // past the hut's time to light
  for (let k = 0; k < 3; k++) stepNight(n, 0, 0, STEP);
  return n;
}
const run = (n: Night, seconds: number, mx = 0, my = 0) => {
  for (let t = 0; t < seconds; t += STEP) stepNight(n, mx, my, STEP);
};
const hopOn = (n: Night) => {
  const { wichtel: w, sled: s } = n;
  [w.x, w.y] = [w.prevX, w.prevY] = [s.x, s.y];
  stepNight(n, 0, 0, STEP);
};

test("a sled stands on the way to every sleigh after the first, each for one ride", () => {
  const n = second();
  const { sled: s, chimney: c, wichtel: w } = n;
  expect(s.stands).toBe(true);
  const toSled = Math.atan2(s.y - w.y, s.x - w.x);
  expect(toSled).toBeCloseTo(Math.atan2(c.sleighY - w.y, c.sleighX - w.x), 1);
  for (const delivered of [1, 2, 3]) {
    if (delivered > 1) {
      c.delivered = delivered;
      stepNight(n, 0, 0, STEP);
    }
    expect(s.stands).toBe(true);
    hopOn(n);
    run(n, RIDE + 1);
    expect([s.stands, s.riding]).toEqual([false, 0]);
  }
});

test("before the first present is home, no sled stands", () => {
  const n = second();
  const first = night(3, 291);
  first.clock = 200;
  for (let k = 0; k < 3; k++) stepNight(first, 0, 0, STEP);
  expect([n.sled.stands, first.chimney.lit, first.sled.stands]).toEqual([true, true, false]);
});

test("it never stands on one of the factory's belts", () => {
  const n = second(4);
  expect(n.place.belt(n.sled.x, n.sled.y)).toBe(0);
});

test("a ride goes far faster than his walk, and bends to where he steers", () => {
  const n = second();
  hopOn(n);
  const { wichtel: w, sled: s } = n;
  const [x, y] = [w.x, w.y];
  run(n, 1);
  expect(Math.hypot(w.x - x, w.y - y)).toBeGreaterThan(2 * n.speed);
  run(n, 1, -Math.cos(s.angle), -Math.sin(s.angle)); // turned back
  const before = [w.x, w.y];
  stepNight(n, 0, 0, STEP);
  expect((w.x - before[0]) * (before[0] - x) + (w.y - before[1]) * (before[1] - y)).toBeLessThan(0);
});

test("it bowls over and calms the grumps in its way, costs no mug, and leaves the boss alone", () => {
  const n = second();
  hopOn(n);
  const { horde, wichtel: w, sled: s } = n;
  const ahead = (d: number) => [w.x + Math.cos(s.angle) * d, w.y + Math.sin(s.angle) * d] as const;
  const grump = horde.spawnAt(...ahead(60));
  const boss = horde.spawnAt(...ahead(140), GENERAL);
  const full = horde.grump[boss];
  run(n, 0.4);
  expect(horde.grumpy(grump)).toBe(false);
  expect(s.tumbles[grump]).toBeGreaterThan(0);
  expect(n.pacified).toBe(1);
  run(n, 0.5);
  expect(horde.grump[boss]).toBe(full);
  expect(n.cocoa).toBe(COCOA);
});

test("on a cosy night he wakes once with every mug full, then falls asleep; on a plain one he falls asleep at once", () => {
  for (const cosy of [true, false]) {
    const n = second();
    n.wakes = cosy ? 1 : 0;
    n.sled.stands = false;
    const bumps = (count: number) => {
      for (let k = 0; k < count && !n.asleep; k++) {
        n.safe = 0;
        n.horde.spawnAt(n.wichtel.x + 2, n.wichtel.y);
        stepNight(n, 0, 0, STEP);
      }
    };
    bumps(COCOA);
    expect([n.asleep, n.cocoa]).toEqual(cosy ? [false, n.mugs] : [true, 0]);
    expect(n.safe).toBeGreaterThan(cosy ? 2 : 0);
    bumps(COCOA);
    expect([n.asleep, n.cocoa]).toEqual([true, 0]);
  }
});
