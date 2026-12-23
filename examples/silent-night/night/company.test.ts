import { expect, test } from "vitest";
import { AINO, EETU, GAP, HUSH, HUSH_REACH, LUMI, PIPARI, TAHTI, TRAY, WAITS } from "./company";
import { GENERAL, SPEED } from "./horde";
import { night, stepNight, type Night } from "./night";
import { perks } from "../home/perks";
import { BOUNCE } from "./romp";

const DT = 1 / 60;

/** A quiet night with `nights` won: no grump, and none on the way. */
function quiet(nights: number) {
  const n = night(1, 291, undefined, nights);
  n.horde.alive.fill(0);
  n.horde.count = 0;
  n.spawnIn = n.marchIn = Infinity;
  n.cookies.wait = Infinity;
  n.finds.step = () => 0; // no golden grump either
  return n;
}
function run(n: Night, s: number, mx = 0) {
  for (let k = 0; k < Math.round(s / DT); k++) stepNight(n, mx, 0, DT);
}

test("as many elves come along as nights are won, none on a first night", () => {
  expect([0, 1, 5, 6].map((nights) => quiet(nights).company.count)).toEqual([0, 1, 5, 5]);
});

test("they walk after him in a row", () => {
  const n = quiet(4);
  run(n, 3, 1);
  const { x } = n.company;
  for (let k = 0; k < 4; k++) expect((k ? x[k - 1] : n.wichtel.x) - x[k]).toBeCloseTo(GAP, 0);
});

/** px the last of the row is behind where she would walk. */
const behind = ({ company: c, wichtel: w }: Night) =>
  Math.hypot(c.x[c.count - 1] - w.x, c.y[c.count - 1] - w.y) - c.count * GAP;

test("they keep up with him in the warmest scarf and boots", () => {
  const n = night(1, 291, { ...perks(), boots: 3 }, 5);
  n.horde.step = () => {};
  n.spawnIn = n.marchIn = n.cookies.wait = Infinity;
  n.horde.alive.fill(0);
  n.tiers.scarf = 5;
  run(n, 10, 1);
  expect(behind(n)).toBeLessThan(5);
});

test("they keep up with the sled and the giant jump", () => {
  for (const ride of [
    (n: Night) => Object.assign(n.sled, { riding: 3 }),
    (n: Night) => Object.assign(n.romp, { kind: BOUNCE, left: 1.5 }),
  ]) {
    const n = quiet(5);
    run(n, 3, 1);
    ride(n);
    run(n, 1.4, 1);
    expect(n.sled.riding + n.romp.left).toBeGreaterThan(0); // a control: he still rides
    expect(behind(n)).toBeLessThan(30);
    run(n, 3, 1);
    expect(behind(n)).toBeLessThan(5);
  }
});

test("Aino, a crumb in her hands, catches up with the sled", () => {
  const n = quiet(1);
  n.company.held = 1;
  n.company.x[AINO] = n.wichtel.x - 60;
  n.sled.riding = 3.6;
  run(n, 3, 1);
  expect(n.crumbs).toBe(1);
});

test("Aino fetches a crumb he cannot reach; alone he leaves it", () => {
  for (const nights of [0, 1]) {
    const n = quiet(nights);
    n.company.wait[AINO] = 0;
    n.dropped.drop(n.wichtel.x + 120, n.wichtel.y);
    run(n, 3);
    expect(n.crumbs).toBe(nights);
    expect(n.company.helped[AINO]).toBe(nights);
  }
});

test("a crumb in Aino's hands counts when the night is won", () => {
  const n = quiet(1);
  n.company.held = 1;
  n.won = true;
  run(n, DT);
  expect(n.crumbs).toBe(1);
});

test("Eetu's bells hold a crowd near the Wichtel for HUSH s, but not the boss, and not for one grump alone", () => {
  const n = quiet(2);
  n.company.wait[EETU] = 0;
  const { x, y } = n.wichtel;
  const a = n.horde.spawnAt(x + HUSH_REACH - 2, y);
  run(n, DT);
  expect(n.company.helped[EETU]).toBe(0);
  n.horde.spawnAt(x - HUSH_REACH + 2, y);
  n.horde.spawnAt(x, y + HUSH_REACH - 2);
  const boss = n.horde.spawnAt(x, y - 60, GENERAL);
  run(n, DT);
  expect(n.company.helped[EETU]).toBe(1);
  expect(n.horde.held[boss]).toBe(0);
  const at = n.horde.x[a];
  run(n, HUSH - 0.1);
  expect(n.horde.x[a]).toBe(at);
  run(n, 0.6);
  expect(n.horde.x[a]).toBeLessThan(at - 0.4 * SPEED * n.horde.pace);
});

test("Lumi's shield takes one bump, then not the next until her wait is over", () => {
  const n = quiet(3);
  n.company.wait[LUMI] = 0;
  const bumped = () => {
    n.safe = 0;
    n.horde.alive.fill(0);
    n.horde.spawnAt(n.wichtel.x, n.wichtel.y);
    run(n, DT);
    return n.cocoa;
  };
  const full = n.cocoa;
  expect(bumped()).toBe(full);
  expect(bumped()).toBe(full - 1);
  n.horde.alive.fill(0);
  run(n, WAITS[LUMI]);
  expect(bumped()).toBe(full - 1);
});

test("Tähti brings a mug only once one is lost", () => {
  const n = quiet(5);
  run(n, WAITS[TAHTI] + 1);
  expect([n.cocoa, n.company.helped[TAHTI]]).toEqual([n.mugs, 0]);
  n.cocoa -= 2;
  run(n, 1);
  expect([n.cocoa, n.company.helped[TAHTI]]).toEqual([n.mugs - 1, 1]);
});

test("Pipari hands him a tray when grumps crowd him, and his cookies fly twice as fast while it lasts", () => {
  const n = quiet(4);
  n.company.wait.fill(999);
  n.company.wait[PIPARI] = 0;
  stepNight(n, 0, 0, DT);
  expect(n.cookies.hot).toBe(0);
  for (const y of [-40, 0, 40]) n.horde.spawnAt(n.wichtel.x + 60, n.wichtel.y + y);
  stepNight(n, 0, 0, DT);
  expect(n.cookies.hot).toBeGreaterThan(TRAY - 0.1);
  expect(n.company.helped[PIPARI]).toBe(1);
});
