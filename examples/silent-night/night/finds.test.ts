import { expect, test } from "vitest";
import { CAROLER, GENERAL, GOLDEN, HUMBUG } from "./horde";
import { TOP, owned } from "./gifts";
import { night, stepNight, type Night } from "./night";

const DT = 1 / 60;
const quiet = (seed = 1) => {
  const n = night(seed, 2000);
  n.horde.alive.fill(0);
  n.horde.count = 0;
  n.spawnIn = n.marchIn = n.cookies.wait = Infinity;
  n.joy = -Infinity;
  n.safe = Infinity;
  return n;
};
const run = (n: Night, s: number) => {
  for (let k = 0; k < Math.round(s / DT); k++) stepNight(n, 0, 0, DT);
};

test("a great bell appears about twice before the boss, in view, and goes after 25 s", () => {
  const n = quiet();
  let [seen, was] = [0, 0];
  while (n.clock < 300) {
    stepNight(n, 0, 0, DT);
    const { bellFor, bellX, bellY } = n.finds;
    if (bellFor > was) {
      seen++;
      expect(Math.hypot(bellX - n.wichtel.x, bellY - n.wichtel.y)).toBeLessThanOrEqual(120);
    }
    was = bellFor;
  }
  expect([seen, was]).toEqual([2, 0]);
});

test("a bell rung calms every grump its wave reaches, each once and each with a crumb, never the boss", () => {
  const n = quiet();
  const { horde, wichtel: w, finds } = n;
  const near = horde.spawnAt(w.x + 80, w.y, HUMBUG); // its crumb out of his pull
  const far = horde.spawnAt(w.x - 250, w.y, CAROLER);
  const beyond = horde.spawnAt(w.x + 600, w.y, HUMBUG);
  const boss = horde.spawnAt(w.x, w.y + 80, GENERAL);
  const points = horde.grump[boss];
  Object.assign(finds, { bellX: w.x, bellY: w.y, bellFor: 5 });
  run(n, 0.5);
  expect([horde.grumpy(near), horde.grumpy(far)]).toEqual([false, true]); // 150 px out
  run(n, 0.7);
  expect([horde.grumpy(far), horde.grumpy(beyond), horde.grump[boss]]).toEqual([false, true, points]);
  expect([n.pacified, n.dropped.lying, finds.rung, finds.bellFor]).toEqual([2, 2, 1, 0]);
});

test("a calmed golden grump leaves a sack; opened, it gives its upgrades at once and the night waits until they are seen", () => {
  const n = quiet();
  while (n.finds.golden < 0) stepNight(n, 0, 0, DT);
  expect(n.clock).toBeLessThan(151);
  const { horde, finds, wichtel: w } = n;
  const slot = finds.golden;
  expect(horde.kind[slot]).toBe(GOLDEN);
  horde.x[slot] = w.x + 40;
  horde.y[slot] = w.y;
  horde.hit(slot, horde.grump[slot]);
  run(n, DT);
  expect([finds.sack, finds.golden]).toEqual([true, -1]);
  w.x = finds.sackX;
  run(n, DT);
  const { prizes } = finds;
  expect([1, 3, 5]).toContain(prizes.length);
  expect(Object.values(n.tiers).reduce((sum, t) => sum + t, 0)).toBe(prizes.length);
  const { clock } = n;
  run(n, 1);
  expect(n.clock).toBe(clock);
  prizes.length = 0;
  run(n, 1);
  expect(n.clock).toBeGreaterThan(clock);
});

test("sacks hold one, three or five upgrades, 70, 25 and 5 in a hundred, an evolution first, never past the four gifts", () => {
  const sizes: Record<number, number> = { 1: 0, 3: 0, 5: 0 };
  for (let seed = 1; seed <= 600; seed++) {
    const n = quiet(seed);
    Object.assign(n.tiers, { cane: TOP, quick: 1, aura: 4 });
    Object.assign(n.finds, { sack: true, sackX: n.wichtel.x, sackY: n.wichtel.y });
    run(n, DT);
    const { prizes } = n.finds;
    sizes[prizes.length]++;
    expect(prizes[0]).toEqual({ upgrade: "whirl", tier: 1 });
    expect(owned(n)).toBeLessThanOrEqual(4);
  }
  expect(sizes[1] / 600).toBeCloseTo(0.7, 1);
  expect(sizes[3] / 600).toBeCloseTo(0.25, 1);
  expect(sizes[5]).toBeGreaterThan(10);
});

test("with every upgrade taken a sack gives a mug of cocoa", () => {
  const n = quiet();
  n.pool = [];
  n.cocoa = 2;
  Object.assign(n.finds, { sack: true, sackX: n.wichtel.x, sackY: n.wichtel.y });
  run(n, DT);
  expect(n.finds.prizes[0]).toEqual({ upgrade: "cocoa", tier: 0 });
  expect(n.cocoa).toBeGreaterThan(2);
});
