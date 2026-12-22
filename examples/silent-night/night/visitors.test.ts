import { describe, expect, test } from "vitest";
import { arrive, visit } from "./arrivals";
import { calmBy } from "./cookies";
import { ENGINE, GOOSE, GOSLING, JACK, MAX, PUFF, SMOKER, WAGON } from "./horde";
import { COCOA, night, stepNight, type Night } from "./night";
import { COUPLED, OUT, RATTLE, WHISTLE } from "./visitors";
import { NIGHTS, nth } from "../home/nights";

const STEP = 1 / 60;
const RING = 300;

/** Night `played` with nothing about and nobody due. */
function empty(played: number) {
  const n = night(1, RING, undefined, played, played);
  n.horde.alive.fill(0);
  n.horde.count = 0;
  n.joy = -Infinity;
  n.spawnIn = n.marchIn = n.visitIn = n.cookies.wait = Infinity;
  return n;
}

const run = (n: Night, s: number, my = 0) => {
  for (let t = STEP / 2; t < s; t += STEP) stepNight(n, 0, my, STEP);
};

const slots = ({ horde }: Night, kind: number) =>
  Array.from({ length: MAX }, (_, i) => i).filter((i) => horde.alive[i] && horde.kind[i] === kind);

describe("the toy train", () => {
  test("whistles outside the view, then runs straight through where he stood and costs a mug", () => {
    const n = empty(nth("factory"));
    arrive(n, ENGINE);
    const [engine] = slots(n, ENGINE);
    const x = n.horde.x[engine];
    run(n, WHISTLE - 0.1);
    expect(n.horde.x[engine]).toBe(x);
    run(n, 4);
    expect(n.cocoa).toBe(COCOA - 1);
    expect(n.horde.y[engine]).toBeCloseTo(night(1, RING).wichtel.y, 0);
  });
  test("misses him once he steps off its line, and is gone past the view", () => {
    const n = empty(nth("factory"));
    arrive(n, ENGINE);
    run(n, 0.6, 1);
    run(n, 12);
    expect(n.cocoa).toBe(COCOA);
    expect([...slots(n, ENGINE), ...slots(n, WAGON)]).toEqual([]);
  });
  test("its wagons keep their distance; a cookie on any counts for the engine, and calm it stops whole", () => {
    const n = empty(nth("factory"));
    arrive(n, ENGINE);
    run(n, WHISTLE + 0.5);
    const { horde } = n;
    const [engine] = slots(n, ENGINE);
    const wagons = slots(n, WAGON);
    expect(wagons.map((i) => Math.round(Math.abs(horde.x[i] - horde.x[engine])))).toEqual(
      [1, 2, 3].map((k) => k * COUPLED),
    );
    const full = horde.grump[engine];
    horde.hit(wagons[2], 3);
    expect(horde.grump[engine]).toBe(full - 3);
    expect(calmBy(horde, n.dropped, wagons[0], 1000)).toBe(1);
    expect(n.dropped.lying).toBe(6);
    expect([engine, ...wagons].map((i) => horde.grumpy(i))).toEqual([false, false, false, false]);
    const x = horde.x[engine];
    run(n, 0.5);
    expect(horde.x[engine]).toBe(x);
  });
});

describe("the geese", () => {
  test("four goslings follow their mother in a row", () => {
    const n = empty(1);
    n.safe = 1e9;
    arrive(n, GOOSE);
    run(n, 3);
    const [mother] = slots(n, GOOSE);
    const row = [mother, ...slots(n, GOSLING)];
    expect(row).toHaveLength(5);
    for (let k = 1; k < row.length; k++)
      expect(
        Math.hypot(n.horde.x[row[k]] - n.horde.x[row[k - 1]], n.horde.y[row[k]] - n.horde.y[row[k - 1]]),
      ).toBeLessThan(25);
  });
  test("she comes round in a curve: a step aside and she passes", () => {
    const { horde } = empty(1);
    const i = horde.spawnAt(0, 0, GOOSE);
    horde.step(100, 0, STEP, RING, Math.random);
    expect(horde.vy[i]).toBeCloseTo(0);
    horde.step(horde.x[i], 100, STEP, RING, Math.random);
    expect(horde.vx[i]).toBeGreaterThan(40); // still mostly the way she went
  });
  test("a calmed gosling leaves the row to close up; the calmed mother takes the rest along", () => {
    const n = empty(1);
    arrive(n, GOOSE);
    const { horde } = n;
    const [mother] = slots(n, GOOSE);
    const [a, b, c, d] = slots(n, GOSLING);
    horde.hit(b, 2);
    expect(horde.ahead[c]).toBe(a);
    expect([a, c, d].map((i) => horde.grumpy(i))).toEqual([true, true, true]);
    horde.hit(mother, 1000);
    expect([a, c, d].map((i) => horde.grumpy(i))).toEqual([false, false, false]);
  });
});

describe("a jack-in-the-box", () => {
  const box = (away: number) => {
    const n = empty(nth("castle"));
    return { n, i: n.horde.spawnAt(n.wichtel.x + away, n.wichtel.y, JACK) };
  };
  test("never moves, and does nothing while he keeps away", () => {
    const { n, i } = box(80);
    const x = n.horde.x[i];
    run(n, 5);
    expect([n.horde.x[i], n.horde.act[i], n.cocoa]).toEqual([x, 0, COCOA]);
  });
  test("rattles first, then springs out and costs a mug whoever still stands by it", () => {
    const { n } = box(24);
    run(n, RATTLE - 0.05);
    expect(n.cocoa).toBe(COCOA);
    run(n, 0.1);
    expect(n.cocoa).toBe(COCOA - 1);
  });
  test("goes back in, harmless again at the same distance", () => {
    const { n, i } = box(24);
    n.safe = 1e9;
    run(n, RATTLE + OUT + 0.1);
    expect(n.horde.radius(i)).toBeLessThan(12);
  });
});

test("a smoking man stops short of him and puffs a ring that makes him sluggish, and no other harm", () => {
  const n = empty(0);
  const i = n.horde.spawnAt(n.wichtel.x + PUFF, n.wichtel.y, SMOKER);
  run(n, 1);
  expect(n.horde.x[i]).toBeCloseTo(n.wichtel.x + PUFF, 0);
  expect(n.pace).toBe(1);
  let slowest = 1;
  for (let t = 0; t < 6; t += STEP) {
    stepNight(n, 0, 0, STEP);
    slowest = Math.min(slowest, n.pace);
  }
  expect(slowest).toBe(0.6);
  expect(n.cocoa).toBe(COCOA);
});

test("visitors come from 1:00, in spikes and never beside a boss, one night its own", () => {
  const comes = (played: number, clock: number, boss = false) => {
    const n = empty(played);
    n.clock = clock;
    n.visitIn = 0;
    visit(n, boss, STEP);
    return n.horde.count > 0;
  };
  const visited = NIGHTS.filter((_, k) => comes(k, 81)).map(({ place }) => place);
  expect(visited).toEqual(["village", "lake", "mountain", "factory", "castle"]);
  expect(comes(1, 41)).toBe(false); // the first minute
  expect(comes(1, 110)).toBe(false); // a breather
  expect(comes(1, 81, true)).toBe(false);
});
