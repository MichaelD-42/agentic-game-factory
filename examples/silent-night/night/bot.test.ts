import { expect, test } from "vitest";
import { skilled } from "./bot";
import { gapTo } from "./gaps";
import { pace } from "./carolers";
import { CAROLER, HUMBUG, STOP } from "./horde";
import { night } from "./night";

const FAR = 2000; // the ring: the night's first Humbugs stay out of sight
const VILLAGE = 1; // night 2

test("given two equally good paths, the skilled bot takes the one outside a song ring", () => {
  const n = night(1, FAR, undefined, VILLAGE, VILLAGE);
  const { wichtel: w } = n;
  const goal = Math.PI / 16; // the sleigh, halfway between his ways at 0 and 22.5 degrees
  n.chimney.lit = true;
  n.chimney.sleighX = w.x + 500 * Math.cos(goal);
  n.chimney.sleighY = w.y + 500 * Math.sin(goal);
  // a caroler and a Humbug mirrored across his way to the sleigh, 55 px off: only the caroler sings over the 0-degree way
  const off = Math.PI / 3;
  n.horde.spawnAt(w.x + 55 * Math.cos(goal - off), w.y + 55 * Math.sin(goal - off), CAROLER);
  n.horde.spawnAt(w.x + 55 * Math.cos(goal + off), w.y + 55 * Math.sin(goal + off), HUMBUG);
  const [mx, my] = skilled()(n);
  expect(Math.atan2(my, mx)).toBeCloseTo(Math.PI / 8);
  const step = n.speed * 0.25; // px he walks before his next decision
  expect(pace({ x: w.x + mx * step, y: w.y + my * step }, n.horde)).toBe(1);
});

test("a caroler standing at its stop distance keeps a constant gap in gapTo over time", () => {
  const n = night(1, FAR, undefined, VILLAGE, VILLAGE);
  const { wichtel: w } = n;
  const i = n.horde.spawnAt(w.x + STOP, w.y, CAROLER);
  for (const t of [0, 0.15, 0.35, 0.6, 0.9]) expect(gapTo(n, i, w.x, w.y, t)).toBeCloseTo(STOP);
});
