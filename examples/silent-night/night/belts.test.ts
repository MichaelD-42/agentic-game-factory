import { expect, test } from "vitest";
import { BELT, onBelt } from "./belts";
import { night, stepNight, type Night } from "./night";
import { perks } from "../home/perks";
import { SPEED } from "./horde";
import { FIRST, DOOR } from "./chimneys";
import { random } from "./random";
import { nth } from "../home/nights";

const STEP = 1 / 60;

/** Night 4, the factory, with nothing about: no grump, no bump, no card. */
function factory() {
  const n = night(1, 2000, perks(), 4, nth("factory"));
  n.horde.alive.fill(0);
  n.horde.count = 0;
  n.safe = 1e9;
  n.joy = -Infinity;
  n.spawnIn = n.marchIn = Infinity;
  return n;
}

/** A spot in the middle of a belt, and one of bare floor with no belt within 60 px. */
function spots(n: Night) {
  const found: { belt?: [number, number]; floor?: [number, number] } = {};
  for (let y = 0; y < 512; y += 4)
    for (let x = 0; x < 512; x += 4) {
      const along = n.place.belt(x, y);
      if (!found.belt && along !== 0 && n.place.belt(x - 60 * Math.sign(along), y) === along)
        found.belt = [x, y];
      let bare = true;
      for (let a = 0; a < 8; a++) bare &&= n.place.belt(x + 60 * Math.cos(a), y + 60 * Math.sin(a)) === 0;
      if (!found.floor && bare) found.floor = [x, y];
    }
  return found as { belt: [number, number]; floor: [number, number] };
}

/** px he moves along x in 1 s standing still at (x, y). */
function carried(n: Night, [x, y]: [number, number]) {
  n.wichtel.x = n.wichtel.prevX = x;
  n.wichtel.y = n.wichtel.prevY = y;
  for (let t = 0; t < 1 - 1e-9; t += STEP) stepNight(n, 0, 0, STEP);
  return n.wichtel.x - x;
}

test("a belt carries the Wichtel standing on it at 40 px/s along the belt; the bare floor does not", () => {
  const n = factory();
  const { belt, floor } = spots(n);
  expect(Math.abs(carried(n, belt))).toBeCloseTo(BELT, 0);
  expect(carried(factory(), floor)).toBe(0);
});

test("a belt carries a grump standing on it too", () => {
  const n = factory();
  const [x, y] = spots(n).belt;
  n.wichtel.x = n.wichtel.prevX = x + 300; // far off, so the grump's own walk is along x only
  n.wichtel.y = n.wichtel.prevY = y;
  const i = n.horde.spawnAt(x, y);
  const way = Math.sign(n.place.belt(x, y));
  stepNight(n, 0, 0, STEP);
  expect(n.horde.x[i] - x).toBeCloseTo((SPEED * n.horde.pace + way * BELT) * STEP, 3); // its walk at him, plus the belt
});

test("a hut never lights with its door on a belt, or the belt would carry him out of its ring", () => {
  for (let seed = 1; seed <= 40; seed++) {
    const n = factory();
    n.rand = random(seed);
    n.clock = FIRST; // the first hut lights on this step
    stepNight(n, 0, 0, STEP);
    const c = n.chimney;
    expect(c.lit).toBe(true);
    for (const [dx, dy] of [
      [0, 0],
      [-DOOR, 0],
      [DOOR, 0],
      [0, -DOOR / 2],
      [0, DOOR / 2],
    ])
      expect(n.place.belt(c.x + dx, c.y + dy)).toBe(0);
  }
});

test("belts cover a share of the factory floor, the same at every repeat of its tile, and nothing in the other nights", () => {
  let on = 0;
  let samples = 0;
  for (let y = 0; y < 512; y += 4)
    for (let x = 0; x < 512; x += 4) {
      samples++;
      if (onBelt(x, y) !== 0) on++;
      expect(onBelt(x - 1024, y + 512)).toBe(onBelt(x, y));
    }
  expect(on / samples).toBeGreaterThan(0.08);
  expect(on / samples).toBeLessThan(0.25);
  for (const played of [0, 1, 2, 3]) expect(night(1, 300, perks(), 3, played).place.belt(100, 100)).toBe(0);
});
