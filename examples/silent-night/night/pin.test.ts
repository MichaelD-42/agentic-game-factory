import { expect, test } from "vitest";
import { perks } from "../home/perks";
import { night, stepNight, type Night } from "./night";

const DT = 1 / 60;
const FAR = 2000;

/** Night 5, its first grumps out of the way, with only the rolling pin at work. */
function rolling(tiers: { pin: number; double?: number }) {
  const n = night(1, FAR, perks(), 4);
  n.horde.alive.fill(0);
  n.horde.count = 0;
  n.spawnIn = 999;
  n.safe = 999;
  n.joy = -Infinity;
  Object.assign(n.tiers, tiers);
  return n;
}
const run = (n: Night, seconds: number) => {
  for (let t = 0; t < seconds; t += DT) {
    n.cookies.wait = 999;
    n.company.wait.fill(999);
    stepNight(n, 0, 0, DT);
  }
};

test("the rolling pin is in the pool only once Pipari is freed by a fourth won night", () => {
  expect(night(1, FAR, perks(), 3).pool).not.toContain("pin");
  expect(night(1, FAR, perks(), 4).pool).toContain("pin");
});

test("it flattens every grump in a broad lane, who lie there a moment, and none beside the lane", () => {
  const n = rolling({ pin: 1 });
  const { horde, wichtel: w } = n;
  horde.tough = 90;
  const [near, beside, off] = [
    [60, 0],
    [70, 18],
    [65, 45],
  ].map(([x, y]) => horde.spawnAt(w.x + x, w.y + y));
  run(n, 1.05);
  expect([near, beside, off].map((i) => n.pin.flat[i] > 0)).toEqual([true, true, false]);
  expect([near, beside, off].map((i) => horde.full[i] - horde.grump[i])).toEqual([4, 4, 0]);
  const x = horde.x[near];
  run(n, 0.3);
  expect(horde.x[near]).toBeCloseTo(x, 3);
});

test("the Double roll sends one each way", () => {
  const n = rolling({ pin: 5, double: 1 });
  const { horde, wichtel: w } = n;
  horde.tough = 90;
  const [right, left] = [60, -60].map((x) => horde.spawnAt(w.x + x, w.y));
  run(n, 1.1);
  expect([right, left].map((i) => horde.grump[i] < horde.full[i])).toEqual([true, true]);
});
