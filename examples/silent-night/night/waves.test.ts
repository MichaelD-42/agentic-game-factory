import { nth } from "../home/nights";
import { describe, expect, test } from "vitest";
import { CAROLER, GRUMP, HUMBUG, Horde, MARCH, MAX, NUTCRACKER, SNOWBALLER } from "./horde";
import { night, stepNight } from "./night";
import { random } from "./random";
import { spawn } from "./spawn";
import { wichtel } from "./walk";
import { CREST, FLOOD, TIDE, WAVES, aimRow, humbug, marchRow, side, tide, wave, type Aim } from "./waves";

const STEP = 1 / 60;
const RING = 300;

/** A Wichtel at (x, y) whose last step went (dx, dy). */
function walking(x: number, y: number, dx: number, dy: number) {
  const w = wichtel(x, y);
  w.prevX = x - dx;
  w.prevY = y - dy;
  return w;
}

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

test("a row of soldiers 18 px apart marches past the Wichtel's side", () => {
  const horde = new Horde();
  const w = wichtel(100, 50);
  const aim: Aim = { angle: 0, aside: 0 };
  aimRow(aim, w, 1, 2, random(3));
  expect(marchRow(horde, w, RING, aim, 5)).toBe(5);
  const row = nutcrackers(horde);
  expect(row).toHaveLength(5);
  const [vx, vy] = [horde.vx[row[0]], horde.vy[row[0]]];
  expect(Math.hypot(vx, vy)).toBeCloseTo(MARCH);
  for (const i of row) expect([horde.vx[i], horde.vy[i]]).toEqual([vx, vy]);
  for (let k = 1; k < row.length; k++) {
    const gap = Math.hypot(horde.x[row[k]] - horde.x[row[k - 1]], horde.y[row[k]] - horde.y[row[k - 1]]);
    expect(gap).toBeCloseTo(18);
  }
  const cx = row.reduce((sum, i) => sum + horde.x[i], 0) / row.length;
  const cy = row.reduce((sum, i) => sum + horde.y[i], 0) / row.length;
  const miss = Math.abs(((w.x - cx) * vy - (w.y - cy) * vx) / MARCH); // the Wichtel's distance from the row's path
  expect(miss).toBeLessThanOrEqual(40);
});

test("a row into a nearly full pool spawns what fits", () => {
  const horde = new Horde();
  for (let i = 0; i < MAX - 2; i++) horde.spawnAt(0, 0);
  expect(marchRow(horde, wichtel(0, 0), RING, { angle: 0, aside: 0 }, 5)).toBe(2);
  expect(horde.count).toBe(MAX);
});

test("no nutcracker before 1:00, a row as it starts", () => {
  const n = night(1, RING);
  n.joy = -Infinity; // no level-ups: gifts would calm the row before it is counted
  n.safe = 1e9; // no bumps: asleep, the night would stop
  for (; n.clock < 59;) stepNight(n, 0, 0, STEP);
  expect(nutcrackers(n.horde)).toHaveLength(0);
  for (; n.clock < 60.5;) stepNight(n, 0, 0, STEP);
  expect(n.wave).toBe(1);
  expect(nutcrackers(n.horde).length).toBeGreaterThan(0);
});

test("rows march at the table's interval, each as long as its row says", () => {
  const n = night(1, RING);
  n.joy = -Infinity;
  n.safe = 1e9;
  n.cookies.wait = 1e9; // no cookies: a calmed soldier would leave the count
  const { march, soldiers } = WAVES[1];
  const from = 2 * TIDE; // a spike begins, in minute 1
  n.clock = from;
  const gap = march / tide(from);
  for (; n.clock < from + 0.5;) stepNight(n, 0, 0, STEP);
  expect(nutcrackers(n.horde)).toHaveLength(soldiers);
  for (; n.clock < from + gap - 1;) stepNight(n, 0, 0, STEP);
  expect(nutcrackers(n.horde)).toHaveLength(soldiers);
  for (; n.clock < from + gap + 0.5;) stepNight(n, 0, 0, STEP);
  expect(nutcrackers(n.horde)).toHaveLength(2 * soldiers);
});

test("grumps come in tides: a spike sends three times a breather's a second, no row marches in a breather, and together they are the table's", () => {
  const came = (from: number, to: number) => {
    const n = night(1, RING);
    n.joy = -Infinity;
    n.safe = n.cookies.wait = 1e9;
    n.clock = from;
    n.horde.alive.fill(0);
    for (; n.clock < to;) stepNight(n, 0, 0, STEP);
    return [n.horde.alive.filter(Boolean).length - nutcrackers(n.horde).length, nutcrackers(n.horde).length];
  };
  const [spike] = came(0, FLOOD);
  const [breather] = came(FLOOD, TIDE);
  expect(spike / FLOOD).toBeGreaterThan((3 * breather) / (TIDE - FLOOD));
  expect(came(TIDE + FLOOD + 0.1, 2 * TIDE - 0.1)[1]).toBe(0);
  expect((tide(0) * FLOOD + tide(FLOOD) * (TIDE - FLOOD)) / TIDE).toBeCloseTo(1, 5);
});

test("the first row of the night passes 60 to 80 px beside him, as a warning", () => {
  const aim: Aim = { angle: 0, aside: 0 };
  for (let seed = 1; seed <= 20; seed++) {
    aimRow(aim, wichtel(0, 0), 0, 2, random(seed));
    expect(Math.abs(aim.aside)).toBeGreaterThanOrEqual(60);
    expect(Math.abs(aim.aside)).toBeLessThanOrEqual(80);
    aimRow(aim, wichtel(0, 0), 1, 2, random(seed));
    expect(Math.abs(aim.aside)).toBeLessThanOrEqual(40);
  }
});

test("from minute 3 every fourth row comes head-on from where he walks", () => {
  const aim: Aim = { angle: 0, aside: 0 };
  const w = walking(0, 0, 0, 1.5); // walking down
  for (let seed = 1; seed <= 10; seed++) {
    aimRow(aim, w, 3, 3, random(seed));
    expect(aim.angle).toBeCloseTo(Math.PI / 2);
  }
  let elsewhere = 0;
  for (let seed = 1; seed <= 10; seed++) {
    aimRow(aim, w, 3, 2, random(seed)); // minute 2: still a random side
    if (Math.abs(aim.angle - Math.PI / 2) > 0.5) elsewhere++;
    aimRow(aim, wichtel(0, 0), 3, 3, random(seed)); // standing still: a random side
    if (Math.abs(aim.angle - Math.PI / 2) > 0.5) elsewhere++;
  }
  expect(elsewhere).toBeGreaterThan(12);
});

test("from minute 3 one Humbug in four appears on the ring ahead of his walk", () => {
  const ahead = (wave: number) => {
    const horde = new Horde();
    const w = walking(0, 0, 1.5, 0); // walking right
    const rand = random(1);
    for (let i = 0; i < MAX; i++) humbug(horde, w, RING, side(w, rand, wave));
    let count = 0;
    for (let i = 0; i < MAX; i++) if (horde.x[i] >= RING * Math.cos(Math.PI / 6) - 0.01) count++;
    return count / MAX; // within 30 degrees of his heading: 1 in 6 by chance
  };
  expect(ahead(2)).toBeLessThan(0.25);
  expect(ahead(3)).toBeGreaterThan(0.3);
});

test("later in the night Humbugs come in packs from one side, but at most two by two beside a boss", () => {
  const came = (clock: number, boss: boolean) => {
    const n = night(1, RING);
    n.horde.alive.fill(0);
    n.clock = clock;
    n.spawnIn = 0;
    n.marchIn = 1e9;
    if (boss) n.general.slot = MAX - 1;
    spawn(n, STEP);
    const { x, y, alive } = n.horde;
    const slots = [...alive.keys()].filter((i) => alive[i]);
    for (const i of slots) {
      expect(Math.hypot(x[i] - x[slots[0]], y[i] - y[slots[0]])).toBeLessThan(60);
      expect(Math.hypot(x[i] - n.wichtel.x, y[i] - n.wichtel.y)).toBeGreaterThanOrEqual(RING - 0.01);
    }
    return slots.length;
  };
  expect(came(30, false)).toBe(1);
  expect(came(6 * TIDE + CREST, false)).toBe(WAVES[4].pack + 1); // a spike's crest
  expect(came(6 * TIDE + 5, false)).toBe(WAVES[4].pack);
  expect(WAVES[4].pack).toBeGreaterThan(2);
  expect(came(250, true)).toBe(2);
});

test("a fresh night starts at 0:00, wave 0", () => {
  const n = night(1, RING);
  expect(n.clock).toBe(0);
  expect(n.wave).toBe(0);
});

test("a grump that comes later in the night takes more grump points, the first minute's none", () => {
  const newest = (clock: number) => {
    const n = night(1, RING);
    n.horde.alive.fill(0);
    n.clock = clock;
    n.spawnIn = 0;
    stepNight(n, 0, 0, STEP);
    return n.horde.grump[0];
  };
  expect(newest(0)).toBe(GRUMP);
  expect(newest(90)).toBe(GRUMP + WAVES[1].tough);
  expect(newest(240)).toBe(Math.ceil((GRUMP + WAVES[4].tough) * (night(1, RING).place.late / 100)));
  expect(WAVES[4].tough).toBeGreaterThan(WAVES[1].tough);
});

/** Every grump night `played`'s first 5 minutes spawn, by kind, with the Wichtel standing out of reach of every bump. */
function spawned(played: number, seed: number) {
  const n = night(seed, RING, undefined, played, played);
  n.safe = 1e9;
  n.joy = -Infinity;
  const fresh: number[] = [];
  const spawnAt = n.horde.spawnAt.bind(n.horde);
  n.horde.spawnAt = (...args) => {
    const i = spawnAt(...args);
    if (i >= 0) fresh.push(i);
    return i;
  };
  const kinds: string[] = [];
  while (n.clock < 300) {
    stepNight(n, 0, 0, STEP);
    for (const i of fresh) kinds.push(`${n.horde.kind[i]}${n.horde.royal[i] ? "-royal" : ""}`);
    fresh.length = 0;
  }
  return kinds;
}

describe("the castle's waves", () => {
  const kinds: string[] = [];
  test.each([1, 2, 3, 4, 5])("seed %i spawns its first 5 minutes", (seed) => {
    kinds.push(...spawned(nth("castle"), seed)); // one night a test: five took more than a test's time on a busy machine
  });
  test("mix every earlier kind with Ice Humbugs and Guards, 10 % to 40 % of the spawns each", () => {
    const share = (kind: string) => kinds.filter((k) => k === kind).length / kinds.length;
    for (const kind of [`${HUMBUG}`, `${NUTCRACKER}`, `${CAROLER}`, `${SNOWBALLER}`])
      expect(share(kind)).toBeGreaterThan(0);
    expect(share(`${HUMBUG}-royal`)).toBeGreaterThanOrEqual(0.1);
    expect(share(`${HUMBUG}-royal`)).toBeLessThanOrEqual(0.4);
    expect(share(`${NUTCRACKER}-royal`)).toBeGreaterThanOrEqual(0.1);
    expect(share(`${NUTCRACKER}-royal`)).toBeLessThanOrEqual(0.4);
  });
});

test("before the castle no grump is in the King's colours", () => {
  const kinds = spawned(nth("factory"), 1);
  expect(kinds.filter((k) => k.endsWith("royal"))).toEqual([]);
  expect(kinds.length).toBeGreaterThan(100); // a control: the count sees the factory's spawns
});
