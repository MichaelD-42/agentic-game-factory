import { expect, test } from "vitest";
import { perks } from "../home/perks";
import { NIGHTS, nth } from "../home/nights";
import { GENERAL, HUMBUG } from "./horde";
import { onIce } from "./ice";
import { night, stepNight, type Night } from "./night";
import { WARN } from "./cracks";

const DT = 1 / 60;
const MIDDLE = [360, 300] as const; // of the tile's biggest patch

/** Night `played` without grumps or cards, the Wichtel at (x, y). */
function quiet(played: number, [x, y]: readonly [number, number] = MIDDLE) {
  const n = night(1, 2000, perks(), 0, played);
  n.joy = -Infinity;
  n.spawnIn = n.marchIn = Infinity;
  n.horde.alive.fill(0);
  n.horde.count = 0;
  Object.assign(n.wichtel, { x, y, prevX: x, prevY: y });
  return n;
}

/** Steps until `done`, `most` s at most; the seconds it took. */
function until(n: Night, done: () => boolean, most = 40, way: readonly [number, number] = [0, 0]) {
  let t = 0;
  for (; t < most && !done(); t += DT) stepNight(n, ...way, DT);
  return t;
}
const cracked = (n: Night) => () => n.cracks.age.some((age) => age < WARN);

test("the lake's ice cracks under him 1.5 s before it breaks, and he falls in, comes ashore and shivers without losing a mug", () => {
  const n = quiet(nth("lake"));
  until(n, cracked(n));
  expect(until(n, () => n.cracks.dunks > 0)).toBeCloseTo(WARN, 1);
  until(n, () => n.cracks.bath === 0);
  const { x, y } = n.wichtel;
  expect(onIce(x, y)).toBe(false);
  expect(n.cocoa).toBe(n.mugs);
  const walked = () => {
    const from = n.wichtel.x;
    stepNight(n, 1, 0, DT);
    return n.wichtel.x - from;
  };
  const cold = walked();
  until(n, () => n.cracks.cold === 0);
  Object.assign(n.wichtel, { x, y });
  expect(walked()).toBeCloseTo(2 * cold, 3);
});

test("walking on as it cracks, he stays dry", () => {
  const n = quiet(nth("lake"));
  until(n, cracked(n));
  until(n, () => false, WARN + 0.2, [1, 0]);
  expect(n.cracks.dunks).toBe(0);
});

test("a grump in a hole falls in and climbs out calmed; the boss does not", () => {
  const n = quiet(nth("lake"));
  n.safe = 1e9;
  until(n, cracked(n));
  const [x, y] = MIDDLE;
  const grump = n.horde.spawnAt(x + 5, y, HUMBUG);
  const boss = n.horde.spawnAt(x, y + 3, GENERAL);
  n.horde.held[grump] = 9;
  until(n, () => n.cracks.dunks > 0);
  expect(n.horde.grumpy(grump)).toBe(false);
  expect(n.cracks.wet[grump]).toBe(1);
  expect(n.pacified).toBe(1);
  expect(n.horde.grumpy(boss)).toBe(true);
});

test.each(NIGHTS.map((_, k) => k).filter((k) => k !== nth("lake")))(
  "no ice cracks on night index %i",
  (played) => {
    const n = quiet(played);
    n.safe = 1e9;
    until(n, cracked(n));
    expect(n.cracks.age.every((age) => age > WARN)).toBe(true);
  },
);
