import { expect, test } from "vitest";
import { perks } from "../home/perks";
import { DOWN, HALF, LONG } from "./avalanche";
import { CHARGE, FIGHT, OPEN, TELEGRAPH } from "./general";
import { HUMBUG } from "./horde";
import { night, stepNight, type Night } from "./night";
import { Yeti } from "./yeti";

const STEP = 1 / 60;
const PASSES = (2 * LONG) / DOWN;

/** A night with the Yeti awake `away` px right of him, about to stomp, and nothing else about. */
function awake(away = 120) {
  const n = night(1, 300, perks());
  const boss = new Yeti();
  Object.assign(n, { general: boss });
  n.horde.alive.fill(0);
  n.horde.count = 0;
  n.joy = -Infinity;
  n.spawnIn = n.marchIn = n.cookies.wait = Infinity;
  boss.wake(n.wichtel, n.horde, n.ring, n.rand);
  n.horde.x[boss.slot] = n.wichtel.x + away;
  n.horde.y[boss.slot] = n.wichtel.y;
  return { n, boss };
}
const run = (n: Night, s: number, mx = 0) => {
  for (let t = STEP / 2; t < s; t += STEP) stepNight(n, mx, 0, STEP);
};

test("a band through the Wichtel darkens for a second, then the avalanche comes down it, and next time three snowballs", () => {
  const { n, boss } = awake();
  n.safe = 1e9;
  run(n, TELEGRAPH - 2 * STEP);
  expect(boss.avalanche.marked).toBe(true);
  expect(boss.avalanche.x).toBe(n.wichtel.x);
  expect(boss.avalanche.falls).toBe(false);
  run(n, 5 * STEP);
  expect(boss.avalanche.marked).toBe(false);
  expect(boss.avalanche.falls).toBe(true);
  run(n, CHARGE + OPEN + TELEGRAPH / 2);
  expect(boss.state).toBe("telegraph");
  expect(boss.avalanche.marked || boss.avalanche.falls).toBe(false);
  expect(boss.lobs.land.filter((l) => l > 0)).toHaveLength(3);
});

test("it costs one who stands still one mug, and one who walks out of the band as it darkens none", () => {
  const { n } = awake();
  run(n, TELEGRAPH + PASSES);
  expect(n.cocoa).toBe(n.mugs - 1);
  const out = awake().n;
  run(out, (HALF + 10) / out.speed, -1);
  run(out, TELEGRAPH + PASSES - (HALF + 10) / out.speed);
  expect(out.cocoa).toBe(out.mugs);
});

test("it carries the grumps in the band down the slope, and leaves those beside it and the Yeti", () => {
  const { n, boss } = awake(0);
  n.safe = 1e9;
  run(n, TELEGRAPH);
  const [x, y] = [boss.avalanche.x, n.wichtel.y];
  const caught = n.horde.spawnAt(x + 10, y - 60, HUMBUG);
  const beside = n.horde.spawnAt(x + HALF + 60, y - 60, HUMBUG);
  const stood = n.horde.y[boss.slot];
  run(n, PASSES * 0.9);
  expect(n.horde.y[caught]).toBeGreaterThan(y + 80);
  expect(n.horde.y[beside]).toBeLessThan(y);
  expect(n.horde.y[boss.slot]).toBe(stood);
});

test("touching him costs nothing, and once he smiles no snow does either", () => {
  const { n, boss } = awake(10);
  run(n, 0.5);
  expect(n.cocoa).toBe(n.mugs);
  run(n, 0.6);
  expect(boss.avalanche.falls).toBe(true);
  n.horde.least = 0;
  n.horde.hit(boss.slot, 1000);
  run(n, PASSES);
  expect(n.won).toBe(true);
  expect(n.cocoa).toBe(n.mugs);
});

test("his bar lasts as long as the others' at the least", () => {
  const { n, boss } = awake();
  n.safe = 1e9;
  run(n, FIGHT / 2);
  n.horde.hit(boss.slot, 1000);
  expect(n.horde.grump[boss.slot] / n.horde.full[boss.slot]).toBeCloseTo(0.5, 1);
});
