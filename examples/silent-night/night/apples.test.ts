import { expect, test } from "vitest";
import { perks } from "../home/perks";
import { HALT, ROLL, ROLLS, TURN, WOBBLE } from "./apples";
import { gapTo } from "./gaps";
import { ALMOND, APPLE, NUTCRACKER, SPEED } from "./horde";
import { COCOA, night, stepNight, type Night } from "./night";
import { swarm } from "./waves";

const STEP = 1 / 60;
const PASS = ROLL * ROLLS; // px of its line

/** A night with one toffee apple `away` px right of him, no other grump and no cookie. */
function lone(away: number) {
  const n = night(1, 2000, perks());
  n.horde.alive.fill(0);
  n.horde.count = 0;
  n.joy = -Infinity;
  n.spawnIn = n.marchIn = n.cookies.wait = Infinity;
  return { n, i: n.horde.spawnAt(n.wichtel.x + away, n.wichtel.y, APPLE) };
}
const run = (n: Night, s: number, my = 0) => {
  for (let t = STEP / 2; t < s; t += STEP) stepNight(n, 0, my, STEP);
};

test("a toffee apple stops, wobbles, rolls on past where he stood and straight back again", () => {
  const { n, i } = lone(HALT + 20);
  n.safe = 1e9;
  run(n, 20 / (SPEED * n.horde.pace) + 3 * STEP);
  const x = n.horde.x[i];
  run(n, WOBBLE - 5 * STEP);
  expect(n.horde.x[i]).toBeCloseTo(x, 1);
  run(n, ROLL + 5 * STEP);
  expect(x - n.horde.x[i]).toBeCloseTo(PASS, -1);
  expect(n.horde.x[i]).toBeLessThan(n.wichtel.x - 40);
  run(n, TURN + ROLL);
  expect(n.horde.x[i]).toBeCloseTo(x, 0);
  run(n, 0.5);
  expect(n.horde.x[i]).toBeCloseTo(x, 0); // it lies dizzy
});

test("it costs one who stands still a mug, and one who steps aside and stays there none", () => {
  const still = lone(HALT - 1).n;
  run(still, WOBBLE + ROLL);
  expect(still.cocoa).toBe(COCOA - 1);
  const { n } = lone(HALT - 1);
  run(n, 24 / 90, 1);
  run(n, WOBBLE + 2 * ROLL + TURN);
  expect(n.cocoa).toBe(COCOA);
});

test("one who steps back onto its line too soon meets it on the way back", () => {
  const { n, i } = lone(HALT - 1);
  run(n, 24 / 90, 1);
  run(n, WOBBLE + ROLL - 24 / 90);
  n.wichtel.y = n.horde.y[i];
  expect(gapTo(n, i, n.wichtel.x, n.wichtel.y, 0)).toBeLessThan(1); // the sim's players know
  run(n, TURN + ROLL);
  expect(n.cocoa).toBe(COCOA - 1);
});

test("rolling, it keeps its line through a crowd, which gives way", () => {
  const { n, i } = lone(HALT - 1);
  n.safe = 1e9;
  run(n, WOBBLE + 2 * STEP);
  const y = n.horde.y[i];
  n.horde.spawnAt(n.horde.x[i] - 20, y + 2, NUTCRACKER);
  run(n, 0.5);
  expect(n.horde.y[i]).toBe(y);
});

test("almonds come in one tight swarm, each calmed by one cookie however late it is", () => {
  const { n, i } = lone(500);
  n.horde.free(i);
  n.horde.tough = 16;
  swarm(n, 8, ALMOND);
  const all = [...n.horde.kind.keys()].filter((k) => n.horde.alive[k]);
  expect(all).toHaveLength(6);
  for (const a of all)
    for (const b of all)
      expect(Math.hypot(n.horde.x[a] - n.horde.x[b], n.horde.y[a] - n.horde.y[b])).toBeLessThan(70);
  for (const k of all) {
    expect(n.horde.kind[k]).toBe(ALMOND);
    expect(n.horde.hit(k, 1)).toBe(true);
  }
});
