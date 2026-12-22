import { expect, test } from "vitest";
import { HUMBUG } from "./horde";
import { COCOA, night, stepNight } from "./night";
import { BATH, COUNTER, POUR } from "./sauna";
import { nth } from "../home/nights";

const DT = 1 / 60;
/** A quiet night whose third sleigh has just crashed, `cocoa` mugs left. */
function third(cocoa: number, played = 0) {
  const n = night(3, 300, undefined, 0, played);
  n.horde.alive.fill(0);
  n.horde.count = 0;
  n.spawnIn = n.marchIn = 1e9;
  n.clock = 136;
  n.chimney.delivered = 2;
  n.cocoa = cocoa;
  stepNight(n, 0, 0, DT); // the sleigh crashes
  stepNight(n, 0, 0, DT);
  return n;
}
const enter = (n: ReturnType<typeof third>) => {
  n.wichtel.x = n.sauna.x;
  n.wichtel.y = n.sauna.y;
  stepNight(n, 1, 0, DT);
};

test("the sauna stands beside the third sleigh, not before", () => {
  const early = night(3, 300);
  for (let k = 0; k < 60; k++) stepNight(early, 0, 0, DT);
  expect(early.sauna.stands).toBe(false);
  const { sauna, chimney } = third(2);
  expect(sauna.stands).toBe(true);
  expect(Math.hypot(sauna.x - chimney.sleighX, sauna.y - chimney.sleighY)).toBeLessThan(80);
});

test("in it no grump reaches him; he comes out with a mug more, pink, the crowd knocked back, and it helps only once", () => {
  const n = third(2);
  const { sauna: s, wichtel: w, horde } = n;
  enter(n);
  expect(s.inside).toBeGreaterThan(0);
  const i = horde.spawnAt(s.x + 2, s.y, HUMBUG);
  while (s.inside > 0) stepNight(n, 1, 0, DT);
  expect([n.cocoa, w.x, w.y]).toEqual([3, s.x, s.y]);
  expect(s.pink).toBeGreaterThan(0);
  expect(Math.hypot(horde.x[i] - w.x, horde.y[i] - w.y)).toBeGreaterThan(24);
  for (let k = 0; k < (BATH + 1) / DT; k++) {
    n.safe = 1;
    stepNight(n, 0, 0, DT);
  }
  expect(n.cocoa).toBe(3);
});

test("with every mug full he walks past it, and it waits", () => {
  const n = third(COCOA);
  enter(n);
  expect([n.sauna.inside, n.sauna.used]).toEqual([0, false]);
});

test("in the factory it stands off the belts", () => {
  const n = third(2, nth("factory"));
  expect(n.place.belt(n.sauna.x, n.sauna.y)).toBe(0);
});

test("at a cocoa stand a bar fills while he stands in its ring; stepping out empties it, and he is never held there", () => {
  const n = third(2, 1);
  n.safe = 1e9; // no goose spoils the count
  const { sauna: s, wichtel: w } = n;
  w.x = s.x;
  w.y = s.y;
  for (let k = 0; k < 1 / DT; k++) stepNight(n, 0, 0, DT);
  expect([n.cocoa, s.held > 0.9]).toEqual([2, true]);
  for (let k = 0; k < 1 / DT; k++) stepNight(n, 1, 0, DT);
  expect(Math.abs(w.x - s.x)).toBeGreaterThan(COUNTER);
  expect([n.cocoa, s.held]).toEqual([2, 0]);
  w.x = s.x;
  for (let k = 0; k < (POUR + 0.1) / DT; k++) stepNight(n, 0, 0, DT);
  expect([n.cocoa, s.used]).toEqual([3, true]);
  for (let k = 0; k < (2 * POUR) / DT; k++) stepNight(n, 0, 0, DT);
  expect(n.cocoa).toBe(3);
});
