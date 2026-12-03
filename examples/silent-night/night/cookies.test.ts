import { expect, test } from "vitest";
import { CALM, GRUMP } from "./horde";
import { ARC, EVERY, PULL } from "./cookies";
import { COCOA, night, stepNight } from "./night";

const STEP = 1 / 60;
const FAR = 2000; // the ring: the night's first Humbugs stay out of range

/** A night with one Humbug at (dx, dy) from the Wichtel, who stays safe so bumps keep out of the way. */
function withHumbug(dx: number, dy: number) {
  const n = night(1, FAR);
  const i = n.horde.count;
  n.horde.spawnAt(n.wichtel.x + dx, n.wichtel.y + dy);
  n.safe = 999;
  n.spawnIn = 999; // no newcomer takes the slot it frees
  return { n, i };
}

function run(n: ReturnType<typeof night>, seconds: number) {
  for (let t = 0; t < seconds; t += STEP) stepNight(n, 0, 0, STEP);
}

test("a cookie flies at the nearest grump in range", () => {
  const { n } = withHumbug(120, 0);
  n.horde.spawnAt(n.wichtel.x, n.wichtel.y + 60);
  run(n, EVERY + STEP);
  const c = n.cookies.life.findIndex((life) => life > 0);
  expect(c).toBeGreaterThanOrEqual(0);
  expect(n.cookies.vy[c]).toBeGreaterThan(0);
  expect(Math.abs(n.cookies.vx[c])).toBeLessThan(1);
});

test("no grump in range, no cookie", () => {
  const n = night(1, FAR);
  run(n, 2 * EVERY);
  expect(n.cookies.life.some((life) => life > 0)).toBe(false);
});

test("a hit lowers the grump bar; an empty bar calms the Humbug, drops a crumb and it waddles off", () => {
  const { n, i } = withHumbug(140, 0);
  run(n, EVERY + 0.8);
  expect(n.horde.grump[i]).toBe(GRUMP - 2);
  for (let t = 0; t < 10 && n.pacified === 0; t += STEP) stepNight(n, 0, 0, STEP);
  expect(n.pacified).toBe(1);
  expect(n.horde.calm[i]).toBeGreaterThan(0);
  expect(n.dropped.alive.some((a) => a === 1) || n.crumbs > 0).toBe(true);
  const d = Math.hypot(n.horde.x[i] - n.wichtel.x, n.horde.y[i] - n.wichtel.y);
  run(n, 1);
  expect(Math.hypot(n.horde.x[i] - n.wichtel.x, n.horde.y[i] - n.wichtel.y)).toBeGreaterThan(d);
  run(n, CALM);
  expect(n.horde.alive[i]).toBe(0);
});

test("a calmed Humbug never costs cocoa", () => {
  const n = night(1, FAR);
  const i = n.horde.count;
  n.horde.spawnAt(n.wichtel.x, n.wichtel.y);
  for (let h = 0; h < GRUMP; h++) n.horde.hit(i);
  stepNight(n, 0, 0, STEP);
  expect(n.cocoa).toBe(COCOA);
});

test("a crumb within reach flies to the Wichtel and counts; a far one waits in the snow", () => {
  const n = night(1, FAR);
  const { x, y } = n.wichtel;
  n.dropped.drop(x + PULL - 2, y);
  n.dropped.drop(x + PULL + 40, y);
  run(n, 0.5);
  expect(n.crumbs).toBe(1);
  expect(n.dropped.alive.filter((a) => a === 1).length).toBe(1);
});

test("a delivery's crumb cannot be caught until it lands", () => {
  const n = night(1, 300);
  const { x, y } = n.wichtel;
  n.dropped.drop(x, y, ARC);
  for (let t = 0; t < ARC - 0.1; t += 1 / 60) stepNight(n, 0, 0, 1 / 60);
  expect(n.crumbs).toBe(0);
  for (let t = 0; t < 0.3; t += 1 / 60) stepNight(n, 0, 0, 1 / 60);
  expect(n.crumbs).toBe(1);
});
