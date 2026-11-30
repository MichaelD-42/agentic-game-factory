import { expect, test } from "vitest";
import { Horde, MARCH, MAX, NUTCRACKER } from "./horde";
import { night, stepNight } from "./night";
import { random } from "./random";
import { wichtel } from "./walk";
import { WAVES, marchRow, wave } from "./waves";

const STEP = 1 / 60;
const RING = 300;

function nutcrackers(horde: Horde) {
  const slots: number[] = [];
  for (let i = 0; i < MAX; i++) if (horde.alive[i] && horde.kind[i] === NUTCRACKER) slots.push(i);
  return slots;
}

test("the table row by the minute, held after the last", () => {
  expect(wave(0)).toBe(0);
  expect(wave(119)).toBe(1);
  expect(wave(120)).toBe(2);
  expect(wave(3600)).toBe(WAVES.length - 1);
});

test("a row of soldiers 14 px apart marches past the Wichtel's side", () => {
  const horde = new Horde();
  const w = wichtel(100, 50);
  expect(marchRow(horde, w, RING, random(3), 5)).toBe(5);
  const row = nutcrackers(horde);
  expect(row).toHaveLength(5);
  const [vx, vy] = [horde.vx[row[0]], horde.vy[row[0]]];
  expect(Math.hypot(vx, vy)).toBeCloseTo(MARCH);
  for (const i of row) expect([horde.vx[i], horde.vy[i]]).toEqual([vx, vy]);
  for (let k = 1; k < row.length; k++) {
    const gap = Math.hypot(horde.x[row[k]] - horde.x[row[k - 1]], horde.y[row[k]] - horde.y[row[k - 1]]);
    expect(gap).toBeCloseTo(14);
  }
  const cx = row.reduce((sum, i) => sum + horde.x[i], 0) / row.length;
  const cy = row.reduce((sum, i) => sum + horde.y[i], 0) / row.length;
  const miss = Math.abs(((w.x - cx) * vy - (w.y - cy) * vx) / MARCH); // the Wichtel's distance from the row's path
  expect(miss).toBeLessThanOrEqual(40);
});

test("a row into a nearly full pool spawns what fits", () => {
  const horde = new Horde();
  for (let i = 0; i < MAX - 2; i++) horde.spawnAt(0, 0);
  expect(marchRow(horde, wichtel(0, 0), RING, random(1), 5)).toBe(2);
  expect(horde.count).toBe(MAX);
});

test("no nutcracker before minute 2, a row as minute 2 starts", () => {
  const n = night(1, RING);
  n.joy = -Infinity; // no level-ups: gifts would calm the row before it is counted
  n.safe = 1e9; // no bumps: asleep, the night would stop
  for (; n.clock < 119;) stepNight(n, 0, 0, STEP);
  expect(nutcrackers(n.horde)).toHaveLength(0);
  for (; n.clock < 120.5;) stepNight(n, 0, 0, STEP);
  expect(n.wave).toBe(2);
  expect(nutcrackers(n.horde).length).toBeGreaterThan(0);
});

test("rows march at the table's interval, each as long as its row says", () => {
  const n = night(1, RING);
  n.joy = -Infinity;
  n.safe = 1e9;
  n.cookies.wait = 1e9; // no cookies: a calmed soldier would leave the count
  const { march, soldiers } = WAVES[2];
  for (; n.clock < 120.5;) stepNight(n, 0, 0, STEP);
  expect(nutcrackers(n.horde)).toHaveLength(soldiers);
  for (; n.clock < 120 + march - 1;) stepNight(n, 0, 0, STEP);
  expect(nutcrackers(n.horde)).toHaveLength(soldiers);
  for (; n.clock < 120 + march + 0.5;) stepNight(n, 0, 0, STEP);
  expect(nutcrackers(n.horde)).toHaveLength(2 * soldiers);
});

test("a fresh night starts at 0:00, wave 0", () => {
  const n = night(1, RING);
  expect(n.clock).toBe(0);
  expect(n.wave).toBe(0);
});
