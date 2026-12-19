import { expect, test } from "vitest";
import { night, stepNight } from "./night";
import { TOP } from "./gifts";
import { GENERAL } from "./horde";
import { auraReach } from "./glitter";

const STEP = 1 / 60;
const FAR = 2000; // the ring: the night's first Humbugs stay out of the way

/** Grump points the aura at tier 5, with Big cookies at 5, takes in 3 s off a grump held `dx` px right of a still Wichtel. */
function auraPoints(dx: number, lights: number) {
  const n = night(1, FAR);
  n.tiers.aura = TOP;
  n.tiers.power = TOP;
  n.tiers.lights = lights;
  n.safe = 999;
  n.spawnIn = 999;
  n.joy = -Infinity;
  const i = n.horde.spawnAt(n.wichtel.x + dx, n.wichtel.y);
  let points = 0;
  for (let t = 0; t < 3; t += STEP) {
    n.cookies.wait = 999; // only the aura works here
    [n.horde.x[i], n.horde.y[i], n.horde.grump[i]] = [n.wichtel.x + dx, n.wichtel.y, 9999];
    stepNight(n, 0, 0, STEP);
    points += 9999 - n.horde.grump[i];
  }
  return points;
}

test("Northern lights: the aura reaches 1.5x as far and calms faster", () => {
  const reach = auraReach(TOP);
  expect(auraPoints(reach * 1.4, 0)).toBe(0);
  expect(auraPoints(reach * 1.4, 1)).toBeGreaterThan(0);
  expect(auraPoints(reach * 1.7, 1)).toBe(0);
  expect(auraPoints(20, 1)).toBeGreaterThan(auraPoints(20, 0) * 1.1);
});

test("Candy whirl: canes circle him all the time, calming grumps on every side", () => {
  const n = night(1, FAR);
  n.tiers.cane = TOP;
  n.tiers.quick = TOP;
  n.tiers.whirl = 1;
  n.safe = 999;
  n.spawnIn = 999;
  n.joy = -Infinity;
  const { x, y } = n.wichtel;
  const spots: [number, number][] = [
    [50, 0],
    [0, 50],
    [-50, 0],
    [0, -50],
  ];
  const slots = spots.map(([dx, dy]) => n.horde.spawnAt(x + dx, y + dy));
  n.horde.grump.fill(9999, slots[0], slots[3] + 1);
  let home = 0; // steps after the first throw with no cane out
  for (let t = 0; t < 8; t += STEP) {
    n.cookies.wait = 999; // only the canes work here
    slots.forEach((i, k) => ([n.horde.x[i], n.horde.y[i]] = [x + spots[k][0], y + spots[k][1]]));
    stepNight(n, 0, 0, STEP);
    if (t > 0.6 && n.cane.out < 0) home++;
  }
  expect(home).toBe(0);
  for (const i of slots) expect(n.horde.grump[i]).toBeLessThan(9999);
});

test("Candy whirl taken while the cane flies: it finishes its flight, so no cane jumps, then both leave from him", () => {
  const n = night(1, FAR);
  const { cane, wichtel: w } = n;
  n.tiers.cane = TOP;
  const step = () => cane.step(w, n.horde, n.dropped, n.tiers, STEP);
  while (cane.out < 0.6) step(); // at the far end of its flight
  n.tiers.whirl = 1;
  let most = 0;
  let [x, y] = [cane.x[0], cane.y[0]];
  let started = 0; // px from him the second cane first shows at
  for (let t = 0; t < 3; t += STEP) {
    const was = cane.whirling;
    step();
    if (cane.whirling && !was) started = Math.hypot(cane.x[1] - w.x, cane.y[1] - w.y);
    most = Math.max(most, Math.hypot(cane.x[0] - x, cane.y[0] - y));
    [x, y] = [cane.x[0], cane.y[0]];
  }
  expect(cane.whirling).toBe(true);
  expect(most).toBeLessThan(6); // 100 px out and back in 1.2 s: 4.4 px a step at its fastest
  expect(started).toBeLessThan(6);
});

test("Northern lights flash no grump white but a boss, where the plain aura flashes each", () => {
  const flashes = (lights: number) => {
    const n = night(1, FAR);
    n.tiers.aura = TOP;
    n.tiers.lights = lights;
    const { x, y } = n.wichtel;
    const slots = [n.horde.spawnAt(x + 30, y), n.horde.spawnAt(x - 30, y)];
    n.horde.kind[slots[1]] = GENERAL;
    n.horde.grump.fill(999);
    n.aura.step(n.wichtel, n.horde, n.dropped, n.tiers, 1);
    return slots.map((i) => [n.horde.flash[i] > 0, n.horde.grump[i]]);
  };
  expect(flashes(0)).toEqual([
    [true, 988],
    [true, 988],
  ]);
  expect(flashes(1)).toEqual([
    [false, 988],
    [true, 988],
  ]);
});
