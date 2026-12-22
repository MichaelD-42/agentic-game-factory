import { expect, test } from "vitest";
import { nth } from "../home/nights";
import { perks } from "../home/perks";
import { BODY } from "./bump";
import { OPEN, TELEGRAPH } from "./general";
import { DECKED, GrumpyFir } from "./grumpyfir";
import { night, stepNight, type Night } from "./night";
import { AFTER, ROOTS, SPACED, STAY } from "./roots";

const STEP = 1 / 60;
/** The forest with its boss just telegraphing, `away` px right of the Wichtel, and nobody else. */
function facing(away = 125) {
  const n = night(1, 300, perks(), 2, nth("forest"));
  n.horde.alive.fill(0);
  n.horde.count = 0;
  n.spawnIn = n.marchIn = n.cookies.wait = Infinity;
  const fir = n.general as GrumpyFir;
  fir.wake(n.wichtel, n.horde, 300, n.rand);
  n.horde.x[fir.slot] = n.wichtel.x + away;
  n.horde.y[fir.slot] = n.wichtel.y;
  stepNight(n, 0, 0, STEP);
  return { n, fir };
}
const run = (n: Night, s: number) => {
  for (let t = STEP / 2; t < s; t += STEP) stepNight(n, 0, 0, STEP);
};

test("the forest's boss is the Grumpy Fir", () => {
  const { n, fir } = facing();
  expect([fir.name, n.place.ground]).toEqual(["Grumpy Fir", "forest"]);
});

test("he warns for a second with a line of nine roots through where the Wichtel stands", () => {
  const { n, fir } = facing();
  expect([fir.state, fir.roots.marked]).toEqual(["telegraph", true]);
  const gaps = Array.from({ length: ROOTS - 1 }, (_, k) => fir.roots.x[k] - fir.roots.x[k + 1]);
  for (const gap of gaps) expect(gap).toBeCloseTo(SPACED, 3);
  expect(Math.min(...[...fir.roots.x].map((x) => Math.abs(x - n.wichtel.x)))).toBeLessThan(SPACED / 2 + 0.1);
  run(n, TELEGRAPH - 0.1);
  expect(fir.roots.life.every((life) => life === 0)).toBe(true);
  expect(n.cocoa).toBe(n.mugs);
});

test("the roots come up one after another and go back under", () => {
  const { n, fir } = facing();
  n.safe = 1e9;
  run(n, TELEGRAPH + 0.02);
  const up = () => [...fir.roots.life.keys()].filter((k) => fir.roots.up(k)).length;
  expect(up()).toBeLessThanOrEqual(2);
  run(n, AFTER * 4);
  expect(up()).toBeGreaterThanOrEqual(4);
  run(n, AFTER * 5 + STAY);
  expect(up()).toBe(0);
});

test("who stands still loses one mug to an attack's roots and cones; who steps 24 px off the line loses none to the roots", () => {
  const still = facing();
  run(still.n, TELEGRAPH + 1.3);
  expect(still.n.cocoa).toBe(still.n.mugs - 1);
  const aside = facing();
  aside.fir.lobs.land.fill(0);
  aside.n.wichtel.y += 24;
  run(aside.n, TELEGRAPH + 1.3);
  expect(aside.n.cocoa).toBe(aside.n.mugs);
});

test("three cones land beside the Wichtel, and touching the Fir costs nothing", () => {
  const { n, fir } = facing();
  expect(fir.lobs.land.filter((land) => land > 0)).toHaveLength(3);
  fir.lobs.land.fill(0);
  fir.roots.clear();
  fir.state = "open";
  fir.time = OPEN;
  n.wichtel.x = n.horde.x[fir.slot];
  run(n, 1);
  expect(n.cocoa).toBe(n.mugs);
});

test("the more he is cheered up, the more hangs on him, and all of it once he smiles", () => {
  const { n, fir } = facing();
  const { horde } = n;
  let last = fir.decked(horde);
  expect(last).toBe(0);
  horde.least = 0;
  while (horde.grumpy(fir.slot)) {
    horde.hit(fir.slot, 7);
    expect(fir.decked(horde)).toBeGreaterThanOrEqual(last);
    last = fir.decked(horde);
  }
  expect(last).toBe(DECKED);
});

test("once he smiles none of his roots costs a mug", () => {
  const { n, fir } = facing();
  run(n, TELEGRAPH + 0.02);
  n.horde.least = 0;
  n.horde.hit(fir.slot, 1000);
  n.wichtel.x = fir.roots.x[4];
  stepNight(n, 0, 0, STEP);
  expect(n.won).toBe(true);
  expect(fir.strike(n.wichtel, BODY)).toBe(false);
});
