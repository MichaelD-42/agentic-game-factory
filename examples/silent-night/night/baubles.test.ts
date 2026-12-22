import { expect, test } from "vitest";
import { night, stepNight } from "./night";
import { TOP } from "./gifts";
import { perks } from "../home/perks";

const STEP = 1 / 60;
const FAR = 2000; // the ring: the night's first Humbugs stay out of the way

/** Crumbs lying and grump points taken after one bauble pops on a grump it leaves grumpy, with the Bauble garland on or off. */
function popped(garland: number) {
  const n = night(1, FAR, { ...perks(), baubles: 1, sock: 1 });
  n.safe = 999;
  n.spawnIn = 999;
  n.joy = -Infinity;
  n.tiers.baubles = TOP;
  n.tiers.sock = TOP;
  n.tiers.garland = garland;
  for (let t = 0; t < 0.6; t += STEP) stepNight(n, 0, 0, STEP);
  const b = n.baubles.alive.indexOf(1);
  n.wichtel.x += 200; // he walks off, out of the crumbs' pull
  const i = n.horde.spawnAt(n.baubles.x[b] + 3, n.baubles.y[b]);
  n.horde.grump[i] = 999;
  n.cookies.wait = 999;
  stepNight(n, 0, 0, STEP);
  expect(n.baubles.alive[b]).toBe(0);
  return [n.dropped.lying, 999 - n.horde.grump[i]];
}

test("Bauble garland: each pop drops a crumb and calms twice as hard", () => {
  expect(popped(0)).toEqual([0, 20]);
  expect(popped(1)).toEqual([1, 40]);
});
