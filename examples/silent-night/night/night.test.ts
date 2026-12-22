import { nth } from "../home/nights";
import { expect, test } from "vitest";
import { MARCH, NUTCRACKER, SPEED } from "./horde";
import { HOLD } from "./chimneys";
import { SAFE } from "./bump";
import { CHEER, SHOWER } from "./shower";
import { COCOA, night, pick, stepNight, type Night } from "./night";
import { levelUp } from "./gifts";
import { marchRow } from "./waves";
import { perks } from "../home/perks";

const STEP = 1 / 60;
const RING = 300;

/** Stands the Wichtel in a lit chimney with its gift, one half step short of delivering. */
function dueDelivery(n: Night) {
  n.chimney.lit = true;
  n.chimney.x = n.wichtel.x;
  n.chimney.y = n.wichtel.y;
  n.chimney.held = HOLD - STEP / 2;
  n.chimney.carrying = true;
}

test("a Humbug touching the Wichtel costs one cocoa, then a safe second", () => {
  const n = night(1, RING);
  n.horde.spawnAt(n.wichtel.x, n.wichtel.y);
  stepNight(n, 0, 0, STEP);
  expect(n.cocoa).toBe(COCOA - 1);
  n.horde.spawnAt(n.wichtel.x, n.wichtel.y);
  for (let t = 0; t < SAFE - 0.1; t += STEP) stepNight(n, 0, 0, STEP);
  expect(n.cocoa).toBe(COCOA - 1);
});

test("a bump pushes the Humbug back", () => {
  const n = night(1, RING);
  const i = n.horde.count; // the night starts with Humbugs on the ring: this one takes the next slot
  n.horde.spawnAt(n.wichtel.x + 2, n.wichtel.y);
  stepNight(n, 0, 0, STEP);
  expect(n.horde.x[i] - n.wichtel.x).toBeGreaterThan(10);
});

test("standing still, the horde arrives, cocoa falls and the Wichtel falls asleep", () => {
  const n = night(1, RING);
  let first = 0;
  n.joy = -Infinity; // no level-ups: this rule is the bumps alone, and gifts would hold the horde off
  for (let t = 0; t < 180 && !n.asleep; t += STEP) {
    stepNight(n, 0, 0, STEP);
    if (!first && n.cocoa < COCOA) first = t;
  }
  expect(first).toBeGreaterThan(3); // the ring is far enough that the night starts calm
  expect(n.asleep).toBe(true);
  expect(n.cocoa).toBe(0);
  const { x, y } = n.wichtel;
  stepNight(n, 1, 0, STEP);
  expect(n.wichtel.x).toBe(x); // asleep, the night stands still
  expect(n.wichtel.y).toBe(y);
});

test("a costly bump pushes the whole crowd far enough that the safe second is a way out", () => {
  const n = night(1, RING);
  const near = n.horde.count + 1;
  n.horde.spawnAt(n.wichtel.x, n.wichtel.y);
  n.horde.spawnAt(n.wichtel.x, n.wichtel.y + 20);
  stepNight(n, 0, 0, STEP);
  expect(Math.hypot(n.horde.x[near] - n.wichtel.x, n.horde.y[near] - n.wichtel.y)).toBeGreaterThan(
    SAFE * SPEED,
  );
});

test("a costly bump knocks the Wichtel back, away from the Humbug, and the shove dies out", () => {
  const n = night(1, RING);
  const start = n.wichtel.x;
  n.horde.spawnAt(start + 3, n.wichtel.y);
  for (let i = 0; i < 30; i++) stepNight(n, 0, 0, STEP);
  expect(n.wichtel.x).toBeLessThan(start - 15);
  const settled = n.wichtel.x;
  for (let i = 0; i < 30; i++) stepNight(n, 0, 0, STEP);
  expect(Math.abs(n.wichtel.x - settled)).toBeLessThan(1);
});

test("while the Wichtel is safe, a Humbug touching him overlaps him and is not pushed", () => {
  const n = night(1, RING);
  n.horde.spawnAt(n.wichtel.x, n.wichtel.y);
  stepNight(n, 0, 0, STEP);
  const i = n.horde.count;
  n.horde.spawnAt(n.wichtel.x, n.wichtel.y);
  stepNight(n, 0, 0, STEP);
  expect(Math.hypot(n.horde.x[i] - n.wichtel.x, n.horde.y[i] - n.wichtel.y)).toBeLessThan(12);
});

test("a Wichtel circling for a minute still has cocoa: the cookies keep up until the spawn table exists", () => {
  for (let seed = 1; seed <= 5; seed++) {
    const n = night(seed, 291); // the ring of a 480x270 view
    for (let t = 0; t < 60 && !n.asleep; t += STEP) stepNight(n, Math.cos(t * 0.6), Math.sin(t * 0.6), STEP);
    expect(n.cocoa, `seed ${seed}`).toBeGreaterThan(0);
  }
});

test("a delivery due on the step the last mug goes does not land: asleep, nothing counts", () => {
  const n = night(1, RING);
  n.cocoa = 1;
  dueDelivery(n);
  n.horde.spawnAt(n.wichtel.x, n.wichtel.y);
  stepNight(n, 0, 0, STEP);
  expect(n.asleep).toBe(true);
  expect(n.chimney.delivered).toBe(0);
});

test("a delivery showers crumbs around the hut, and those near the Wichtel fly to him", () => {
  const n = night(1, RING);
  dueDelivery(n);
  const lying = () => n.dropped.alive.reduce((a, b) => a + b, 0);
  const before = n.crumbs + lying();
  stepNight(n, 0, 0, STEP);
  expect(n.chimney.delivered).toBe(1);
  expect(n.crumbs + lying() - before).toBe(SHOWER);
  for (let t = 0; t < 1; t += STEP) stepNight(n, 0, 0, STEP);
  expect(n.crumbs).toBeGreaterThan(0);
});

test("a delivery that fills the joy bar opens the cards only once its shower has played", () => {
  const n = night(1, RING);
  dueDelivery(n);
  n.joy = 100; // full: without the wait the cards would open on this very step
  stepNight(n, 0, 0, STEP);
  expect(n.chimney.delivered).toBe(1);
  for (let t = STEP; t < CHEER - 0.05; t += STEP) stepNight(n, 0, 0, STEP);
  expect(n.offer).toHaveLength(0);
  for (let t = 0; t < 0.1; t += STEP) stepNight(n, 0, 0, STEP);
  expect(n.offer.length).toBeGreaterThan(0);
});

test("hut perks deepen the night: more mugs, a wider pull, a faster walk, a fourth card", () => {
  const base = night(1, RING);
  const n = night(1, RING, { ...perks(), cocoa: 2, magnet: 3, boots: 3, cards: 1 });
  expect(n.cocoa).toBe(COCOA + 2);
  n.offer.push("cocoa");
  pick(n, 0);
  expect(n.cocoa).toBe(COCOA + 2); // a cocoa card fills to the bought mugs, never past
  for (const m of [base, n]) {
    m.horde.alive.fill(0); // no grump nearby to drop a crumb of its own
    m.dropped.drop(m.wichtel.x + 70, m.wichtel.y); // beyond the base pull, inside three mitten tiers
    m.joy = -100; // no cards in the way
    for (let t = 0; t < 1; t += STEP) stepNight(m, 0, -1, STEP);
  }
  expect(base.crumbs).toBe(0);
  expect(n.crumbs).toBe(1);
  expect(base.wichtel.y - n.wichtel.y).toBeCloseTo(30, 0); // 3 boot tiers: 120 px/s against 90
  levelUp(n);
  expect(n.offer).toHaveLength(4);
});

test("a won night holds the Wichtel still between steps", () => {
  const n = night(1, 291);
  stepNight(n, 1, 0, 1 / 60);
  expect(n.wichtel.prevX).not.toBe(n.wichtel.x);
  n.won = true;
  stepNight(n, 1, 0, 1 / 60);
  expect(n.wichtel.prevX).toBe(n.wichtel.x);
});

test.each([0, 4, 11, 40])(
  "a nutcracker row %i px off costs a still Wichtel one mug and keeps its line",
  (off) => {
    const n = night(1, RING);
    const w = n.wichtel;
    n.cookies.wait = 1e9; // the row stays grumpy
    n.horde.alive.fill(0); // no Humbug nudges a soldier
    n.spawnIn = 1e9;
    marchRow(n.horde, w, off, { angle: 0.5, aside: 3 }, 8);
    const row = [...n.horde.kind.keys()].filter((i) => n.horde.alive[i] && n.horde.kind[i] === NUTCRACKER);
    const [vx, vy] = [n.horde.vx[row[0]], n.horde.vy[row[0]]];
    for (let t = 0; t < 4; t += STEP) stepNight(n, 0, 0, STEP);
    expect(n.cocoa).toBe(COCOA - 1);
    const along = row.map((i) => (n.horde.x[i] * vx + n.horde.y[i] * vy) / MARCH);
    for (const a of along) expect(a).toBeCloseTo(along[0], 1);
  },
);

test("the next hut lights only once the delivery's shower has been seen", () => {
  const n = night(1, RING);
  n.safe = 1e9;
  n.clock = 80; // the second hut is due
  Object.assign(n.chimney, { x: n.wichtel.x, y: n.wichtel.y, lit: true, carrying: true, held: 1.99 });
  while (n.chimney.delivered === 0) stepNight(n, 0, 0, STEP);
  for (let t = 0; t < 0.9; t += STEP) stepNight(n, 0, 0, STEP);
  expect(n.chimney.lit).toBe(false);
  for (let t = 0; t < 0.2; t += STEP) stepNight(n, 0, 0, STEP);
  expect(n.chimney.lit).toBe(true);
});

test("the factory's marches send wind-up squads; the woods' rows never stop", () => {
  /** The wind timers of the soldiers night `played`'s first row sends. */
  const winds = (played: number) => {
    const n = night(1, RING, perks(), 3, played);
    n.clock = 120; // minute two: rows march
    n.marchIn = 0;
    stepNight(n, 0, 0, STEP);
    return [...n.horde.kind.keys()]
      .filter((i) => n.horde.alive[i] && n.horde.kind[i] === NUTCRACKER)
      .map((i) => n.horde.wind[i]);
  };
  const factory = winds(nth("factory"));
  const woods = winds(0);
  expect(factory.length).toBeGreaterThan(0);
  expect(factory.every((s) => s >= 0)).toBe(true);
  expect(woods.length).toBeGreaterThan(0);
  expect(woods.every((s) => s === -1)).toBe(true);
});

test("on a new player's first night the grumps there at the start stay alone until the first gift is picked up", () => {
  const n = night(1, RING);
  n.chimney.first = true;
  const { count } = n.horde;
  n.safe = Infinity;
  n.cookies.wait = Infinity;
  for (let t = 0; t < 30; t += STEP) stepNight(n, 0, 0, STEP);
  expect(n.horde.count).toBe(count);
  n.wichtel.x = n.chimney.sleighX;
  n.wichtel.y = n.chimney.sleighY;
  for (let t = 0; t < 5; t += STEP) stepNight(n, 0, 0, STEP);
  expect(n.horde.count).toBeGreaterThan(count);
});
