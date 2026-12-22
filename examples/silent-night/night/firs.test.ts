import { expect, test } from "vitest";
import { perks } from "../home/perks";
import { nth } from "../home/nights";
import { NEARBY, WAKE, asleep } from "./firs";
import { FIR, SPEED, SPRIG } from "./horde";
import { night, stepNight, type Night } from "./night";
import { PLACES } from "./places";

const STEP = 1 / 60;

/** The forest with one sneaky fir `away` px right of him, no other grump and no cookie. */
function lone(away: number) {
  const n = night(1, 2000, perks(), 2, nth("forest"));
  n.horde.alive.fill(0);
  n.horde.count = 0;
  n.spawnIn = n.marchIn = n.cookies.wait = Infinity;
  return { n, i: n.horde.spawnAt(n.wichtel.x + away, n.wichtel.y, FIR) };
}
const run = (n: Night, s: number) => {
  for (let t = STEP / 2; t < s; t += STEP) stepNight(n, 0, 0, STEP);
};

test("a sneaky fir stands still like any tree until he is near", () => {
  const { n, i } = lone(NEARBY + 5);
  const x = n.horde.x[i];
  run(n, 5);
  expect(n.horde.x[i]).toBe(x);
  expect(asleep(n.horde, i)).toBe(true);
  expect(n.cocoa).toBe(n.mugs);
});

test("near him it wakes for half a second, then tiptoes after him at a Humbug's pace, and does not doze off again", () => {
  const { n, i } = lone(NEARBY - 5);
  const { horde, wichtel: w } = n;
  const x = horde.x[i];
  run(n, WAKE - 0.1);
  expect(horde.x[i]).toBe(x);
  expect(asleep(horde, i)).toBe(false);
  run(n, 0.1 + 0.5);
  expect(x - horde.x[i]).toBeCloseTo(SPEED * horde.pace * 0.5, 0);
  w.x -= 200;
  const far = horde.x[i];
  run(n, 0.5);
  expect(horde.x[i]).toBeLessThan(far - 5);
});

test("a cookie finds it while it stands, and wakes it", () => {
  const { n, i } = lone(NEARBY + 40);
  n.horde.hit(i, 1);
  expect(n.horde.grump[i]).toBe(n.horde.full[i] - 1);
  run(n, WAKE + 0.5);
  expect(n.horde.x[i]).toBeLessThan(n.wichtel.x + NEARBY + 35);
});

test("the forest's marches are rows of little firs, each calmed by one cookie", () => {
  const { n, i } = lone(500);
  n.horde.free(i);
  n.horde.tough = 16;
  PLACES[nth("forest")].march(n, 8);
  const row = [...n.horde.kind.keys()].filter((k) => n.horde.alive[k]);
  expect(row.length).toBeGreaterThanOrEqual(3);
  for (const k of row) {
    expect(n.horde.kind[k]).toBe(SPRIG);
    expect(n.horde.hit(k, 1)).toBe(true);
  }
});
