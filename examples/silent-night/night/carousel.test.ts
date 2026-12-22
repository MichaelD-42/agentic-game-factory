import { expect, test } from "vitest";
import { perks } from "../home/perks";
import { AGAIN, Carousel, GALLOP, GAP, LASTS, SLOTS } from "./carousel";
import { CHARGE, FIGHT, TELEGRAPH } from "./general";
import { night, stepNight, type Night } from "./night";

const STEP = 1 / 60;

/** A night with the Carousel awake `away` px right of him, about to warn, and nothing else about. */
function awake(away = 125) {
  const n = night(1, 300, perks());
  n.place = { ...n.place, boss: () => new Carousel() };
  const boss = new Carousel();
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
const run = (n: Night, s: number, way: () => [number, number] = () => [0, 0]) => {
  for (let t = STEP / 2; t < s; t += STEP) stepNight(n, ...way(), STEP);
};
const out = (boss: Carousel) => boss.notes.life.filter((l) => l > 0).length;

test("it warns for a second, then sends nine horses evenly round it but for one gap, and nine more", () => {
  const { n, boss } = awake();
  n.safe = 1e9;
  run(n, TELEGRAPH - 2 * STEP);
  expect(boss.state).toBe("telegraph");
  expect(out(boss)).toBe(0);
  run(n, 5 * STEP);
  expect(out(boss)).toBe(SLOTS - GAP);
  const ways = [...boss.notes.life.keys()]
    .filter((k) => boss.notes.life[k] > 0)
    .map((k) => Math.atan2(boss.notes.vy[k], boss.notes.vx[k]))
    .sort((a, b) => a - b);
  const steps = ways.map((a, k) => (k > 0 ? a - ways[k - 1] : a - ways.at(-1)! + Math.PI * 2));
  const slot = (Math.PI * 2) / SLOTS;
  expect(steps.filter((s) => Math.abs(s - slot) < 0.01)).toHaveLength(SLOTS - GAP - 1);
  expect(steps.filter((s) => Math.abs(s - slot * (GAP + 1)) < 0.01)).toHaveLength(1);
  run(n, AGAIN);
  expect(out(boss)).toBe(2 * (SLOTS - GAP));
  run(n, LASTS);
  expect(out(boss)).toBe(0);
});

test("one who stands still is hit, and one who walks to the gap as it warns is not, on either side", () => {
  const { n } = awake();
  run(n, TELEGRAPH + LASTS);
  expect(n.cocoa).toBeLessThan(n.mugs);
  for (const attacks of [1, 2]) {
    const { n, boss } = awake();
    if (attacks === 2) boss["side"] = -1;
    const to = (): [number, number] => {
      const { horde, wichtel: w } = n;
      const [x, y] = [
        horde.x[boss.slot] + Math.cos(boss.gap) * 125 - w.x,
        horde.y[boss.slot] + Math.sin(boss.gap) * 125 - w.y,
      ];
      const d = Math.hypot(x, y);
      return boss.state === "march" || d < 3 ? [0, 0] : [x / d, y / d];
    };
    run(n, TELEGRAPH + AGAIN + LASTS, to);
    expect(n.cocoa).toBe(n.mugs);
  }
});

test("a horse gallops slower than he walks, and touching the Carousel costs nothing", () => {
  const { n, boss } = awake(20);
  expect(GALLOP).toBeLessThan(n.speed);
  run(n, 0.5);
  expect(boss.state).toBe("telegraph");
  expect(n.cocoa).toBe(n.mugs);
});

test("once it smiles no horse costs a mug", () => {
  const { n, boss } = awake();
  run(n, TELEGRAPH + CHARGE);
  expect(out(boss)).toBeGreaterThan(0);
  n.horde.least = 0;
  n.horde.hit(boss.slot, 1000);
  run(n, LASTS);
  expect(n.won).toBe(true);
  expect(n.cocoa).toBe(n.mugs);
});

test("its bar lasts as long as the others' at the least", () => {
  const { n, boss } = awake();
  n.safe = 1e9;
  run(n, FIGHT / 2);
  n.horde.hit(boss.slot, 1000);
  expect(n.horde.grump[boss.slot] / n.horde.full[boss.slot]).toBeCloseTo(0.5, 1);
});
