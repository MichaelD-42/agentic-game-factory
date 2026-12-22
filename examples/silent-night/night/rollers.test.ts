import { expect, test } from "vitest";
import { perks } from "../home/perks";
import { HUMBUG, PUSH, ROLLER } from "./horde";
import { COCOA, night, stepNight, type Night } from "./night";
import { BALL_SPEED, LARGE, LIVES, SMALL } from "./rollers";
import { SPEED } from "./walk";
import { WINDUP } from "./throwers";

const STEP = 1 / 60;

/** A night with one hare standing right of him, no other grump and no cookie. */
function lone() {
  const n = night(1, 2000, perks());
  n.horde.alive.fill(0);
  n.horde.count = 0;
  n.joy = -Infinity;
  n.spawnIn = n.marchIn = n.cookies.wait = Infinity;
  return { n, i: n.horde.spawnAt(n.wichtel.x + PUSH, n.wichtel.y, ROLLER) };
}
const run = (n: Night, s: number, my = 0) => {
  for (let t = STEP / 2; t < s; t += STEP) stepNight(n, 0, my, STEP);
};
const rolling = (n: Night) => [...n.rollers.balls.life.keys()].filter((k) => n.rollers.balls.life[k] > 0);

test("a hare stands, warns and lets its snowball go, which grows as it rolls and falls apart", () => {
  const { n } = lone();
  n.safe = 1e9;
  run(n, WINDUP - 2 * STEP);
  expect(rolling(n)).toHaveLength(0);
  run(n, 5 * STEP);
  const [k] = rolling(n);
  const early = n.rollers.size(k);
  expect(early).toBeCloseTo(SMALL, 0);
  run(n, LIVES - 0.2);
  expect(n.rollers.size(k)).toBeGreaterThan(LARGE - 1);
  expect(n.rollers.balls.x[k]).toBeLessThan(n.wichtel.x - 60); // well past him
  run(n, 0.4);
  expect(rolling(n)).toHaveLength(0);
});

test("the ball costs one who stands still one mug, and one who steps aside none", () => {
  const still = lone().n;
  run(still, WINDUP + LIVES);
  expect(still.cocoa).toBe(COCOA - 1);
  const { n } = lone();
  run(n, WINDUP + 0.1);
  run(n, 40 / SPEED, 1);
  run(n, LIVES);
  expect(n.cocoa).toBe(COCOA);
});

test("it bowls over the grump in its way, who sits a while, and leaves one beside it alone", () => {
  const { n } = lone();
  n.safe = 1e9;
  const hit = n.horde.spawnAt(n.wichtel.x + PUSH - 40, n.wichtel.y, HUMBUG);
  const off = n.horde.spawnAt(n.wichtel.x + PUSH - 40, n.wichtel.y + 60, HUMBUG);
  run(n, WINDUP + 60 / BALL_SPEED);
  expect(n.horde.held[hit]).toBeGreaterThan(0);
  expect(n.horde.held[off]).toBe(0);
});
