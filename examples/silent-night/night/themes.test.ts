import { NIGHTS, nth } from "../home/nights";
import { expect, test } from "vitest";
import { calmBy } from "./cookies";
import { DRUMMER, HUMBUG, LEAD, MAX, SLEEPYHEAD, TIDDLER } from "./horde";
import { night } from "./night";
import { spawn } from "./spawn";
import { PLAIN, SPECIAL, STOUT, SWARM, theme } from "./themes";
import { FLOOD, TIDE } from "./waves";

const STEP = 1 / 60;

/** Night 4 at a clock time with nothing about, no row due, and `about` grumps far off. */
function at(clock: number, about = 0, played = nth("bakery")) {
  const n = night(1, 300, undefined, played, played);
  n.horde.alive.fill(0);
  n.clock = clock;
  n.spawnIn = 0;
  n.marchIn = 1e9;
  for (let k = 0; k < about; k++) n.horde.spawnAt(5000, 5000);
  return n;
}

/** The kinds `s` seconds of spawning send beyond the `about` already there. */
function sent(clock: number, s: number, about: number) {
  const n = at(clock, about);
  for (let t = 0; t < s; t += STEP) {
    n.clock = clock + t;
    spawn(n, STEP);
  }
  const { alive, x, kind } = n.horde;
  return [...kind].filter((_, i) => alive[i] && x[i] !== 5000);
}

test("tides change their theme: plain, a swarm, the night's own, a few tough ones, and at the end all together", () => {
  const themes = Array.from({ length: 9 }, (_, k) => theme(k * TIDE + 1));
  expect(themes).toEqual([PLAIN, SWARM, SPECIAL, STOUT, SWARM, SPECIAL, PLAIN, PLAIN, PLAIN]);
});

test("a swarm is all Tiddlers but for the night's own, more of them than a tough tide's grumps, whose packs a Sleepyhead leads", () => {
  const tough = sent(3 * TIDE, 4, 60);
  const swarm = sent(TIDE, 4, 60);
  const count = (kinds: number[], kind: number) => kinds.filter((k) => k === kind).length;
  expect(swarm.length).toBeGreaterThan(1.4 * tough.length);
  expect(count(swarm, HUMBUG)).toBe(0);
  expect(count(swarm, TIDDLER)).toBeGreaterThan(swarm.length / 2);
  expect(count(tough, SLEEPYHEAD)).toBeGreaterThan(0);
  expect(count(tough, TIDDLER)).toBe(0);
  expect(count(sent(3 * TIDE, FLOOD, 0), SLEEPYHEAD)).toBeLessThanOrEqual(6);
});

test("one plain cookie calms a Tiddler however late it is; a Sleepyhead takes three Humbugs' points", () => {
  const { horde } = at(0);
  Object.assign(horde, { tough: 10, late: 150 });
  expect(horde.points(TIDDLER)).toBe(2);
  expect(horde.points(SLEEPYHEAD)).toBe(3 * horde.points(HUMBUG));
});

test("from the fifth tide one Drummer leads each, and grumps near him walk faster until he is calm", () => {
  const drummers = (tide: number) => sent(tide * TIDE, 6, 0).filter((k) => k === DRUMMER).length;
  expect([2, 3, 4, 5, 6].map(drummers)).toEqual([0, 0, 1, 1, 1]);
  const n = at(0);
  const { horde } = n;
  const i = horde.spawnAt(200, 0);
  const far = horde.spawnAt(200, 150);
  const drum = horde.spawnAt(LEAD, 0);
  horde.become(drum, DRUMMER);
  /** px a grump walks in half a second. */
  const walked = (slot: number) => {
    const [x, y] = [horde.x[slot], horde.y[slot]];
    for (let t = 0; t < 0.5; t += STEP) horde.step(0, 0, STEP, 300, n.rand);
    return Math.hypot(horde.x[slot] - x, horde.y[slot] - y);
  };
  Object.assign(horde.x, { [i]: LEAD + 60 });
  const plain = walked(far);
  horde.x[i] = LEAD + 60;
  expect(walked(i)).toBeGreaterThan(1.25 * plain);
  expect(horde.x[drum]).toBe(LEAD); // he stands and drums
  horde.hit(drum, 1000);
  horde.x[i] = LEAD + 60;
  expect(walked(i)).toBeCloseTo(plain, 0);
});

test("each night brings only a few new faces: a Sleepyhead from night 2, a Drummer from the bakery", () => {
  const comes = (played: number, clock: number, kind: number) => {
    const n = at(clock, 0, played);
    for (let t = 0; t < 4; t += STEP) spawn(n, STEP);
    return n.horde.about(kind) > 0;
  };
  const from = (clock: number, kind: number) =>
    NIGHTS.filter((_, k) => comes(k, clock, kind)).map((n) => n.place);
  expect(from(3 * TIDE, SLEEPYHEAD)).toEqual(NIGHTS.slice(1).map((n) => n.place));
  expect(from(6 * TIDE, DRUMMER)).toEqual(NIGHTS.slice(nth("bakery")).map((n) => n.place));
});

test("a spike's packs hurry while few grumps are about, and never in a breather or beside a boss", () => {
  const first = 6 * TIDE;
  expect(sent(first, 4, 0).length).toBeGreaterThan(1.4 * sent(first, 4, 60).length);
  const rest = first + FLOOD + 0.1;
  expect(sent(rest, 8, 0).length).toBe(sent(rest, 8, 60).length);
  const left = (about: number) => {
    const n = at(first, about);
    n.spawnIn = 1;
    n.general.slot = MAX - 1;
    spawn(n, STEP);
    return n.spawnIn;
  };
  expect(left(0)).toBe(left(60));
});

test("every other calmed Tiddler leaves a crumb, a Humbug one, a Sleepyhead four and a Drummer three", () => {
  const crumbs = (kind: number) => {
    const n = at(0);
    for (let k = 0; k < 10; k++) calmBy(n.horde, n.dropped, n.horde.spawnAt(0, 0, kind), 1000);
    return n.dropped.lying;
  };
  expect([TIDDLER, HUMBUG, SLEEPYHEAD, DRUMMER].map(crumbs)).toEqual([5, 10, 40, 30]);
});
