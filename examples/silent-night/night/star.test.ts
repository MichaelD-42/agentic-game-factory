import { expect, test } from "vitest";
import { night, stepNight, type Night } from "./night";
import { TOP } from "./gifts";
import { LENGTH } from "./star";
import { perks } from "../home/perks";

const STEP = 1 / 60;
const FAR = 2000; // the ring: the night's first Humbugs stay out of the way

function run(n: Night, seconds: number, each: () => void) {
  for (let t = 0; t < seconds; t += STEP) {
    n.cookies.wait = 999; // only the star works here
    each();
    stepNight(n, 0, 0, STEP);
  }
}

test("Northern star: two beams, opposite each other, sweep round him and reach farther", () => {
  const n = night(1, FAR, { ...perks(), star: 1, lantern: 1 });
  n.safe = 999;
  n.spawnIn = 999;
  n.joy = -Infinity;
  n.tiers.star = TOP;
  n.tiers.lantern = TOP;
  n.tiers.northstar = 1;
  const { x, y } = n.wichtel;
  const far = LENGTH * 1.5 * 1.15; // beyond the beam with the lantern at 5
  const spots: [number, number][] = [
    [60, 0],
    [-60, 0],
    [0, far],
  ];
  const slots = spots.map(([dx, dy]) => n.horde.spawnAt(x + dx, y + dy));
  n.horde.grump.fill(9999, slots[0], slots[2] + 1);
  const firstHit = [Infinity, Infinity, Infinity];
  run(n, 4, () =>
    slots.forEach((i, k) => {
      [n.horde.x[i], n.horde.y[i]] = [x + spots[k][0], y + spots[k][1]];
      if (n.horde.grump[i] < 9999) firstHit[k] = Math.min(firstHit[k], n.clock);
    }),
  );
  expect(firstHit[0]).toBeLessThan(4);
  expect(firstHit[1]).toBeCloseTo(firstHit[0], 1); // the other beam, at once
  expect(firstHit[2]).toBeLessThan(4);
});
