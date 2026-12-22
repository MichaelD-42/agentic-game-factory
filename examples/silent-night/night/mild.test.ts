import { expect, test } from "vitest";
import { DELIVERIES } from "./chimneys";
import { GRUMP, HUMBUG, MAX, MILD } from "./horde";
import { night, stepNight } from "./night";

const STEP = 1 / 60;

test("while the boss is awake the crowd is mild: grumps about lose their extra points, new ones are soft and no row marches", () => {
  const n = night(1, 291);
  n.safe = Infinity;
  n.joy = -Infinity;
  n.clock = 230; // minute four, the crowd at its toughest
  const old = n.horde.spawnAt(n.wichtel.x + 200, n.wichtel.y);
  n.horde.grump[old] = 40;
  n.chimney.delivered = DELIVERIES;
  stepNight(n, 0, 0, STEP);
  expect(n.general.slot).toBeGreaterThanOrEqual(0);
  expect(n.horde.grump[old]).toBe(GRUMP + MILD);
  const { rows } = n;
  n.horde.alive.fill(0, 0, n.general.slot);
  n.marchIn = 0;
  let most = 0;
  for (let t = 0; t < 12; t += STEP) {
    n.cookies.wait = 999;
    stepNight(n, 0, 0, STEP);
    for (let i = 0; i < MAX; i++)
      if (n.horde.grumpy(i) && n.horde.kind[i] === HUMBUG) most = Math.max(most, n.horde.grump[i]);
  }
  expect(n.rows).toBe(rows);
  expect(most).toBe(GRUMP + MILD);
});
