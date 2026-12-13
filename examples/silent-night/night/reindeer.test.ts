import { expect, test } from "vitest";
import { night, stepNight, type Night } from "./night";
import { TOP } from "./gifts";
import { perks } from "../home/perks";

const STEP = 1 / 60;

function run(n: Night, seconds: number, each: () => void) {
  for (let t = 0; t < seconds; t += STEP) {
    n.cookies.wait = 999; // only the reindeer work here
    each();
    stepNight(n, 0, 0, STEP);
  }
}

test("Reindeer herd: three gallop abreast, calming grumps on the lines either side of the first one's, each 14 grump points a tier", () => {
  const herd = (on: number) => {
    const n = night(1, 291, { ...perks(), reindeer: 1, scarf: 1 });
    n.horde.alive.fill(0);
    n.safe = 999;
    n.spawnIn = 999;
    n.joy = -Infinity;
    n.tiers.reindeer = TOP;
    n.tiers.scarf = TOP;
    n.tiers.herd = on;
    const { x, y } = n.wichtel;
    const spots: [number, number][] = [
      [60, 0], // the nearest: the middle line
      [-150, 24], // abreast below
      [150, -24], // abreast above
      [0, 90], // off every line
    ];
    const slots = spots.map(([dx, dy]) => n.horde.spawnAt(x + dx, y + dy));
    n.horde.grump.fill(9999);
    run(n, 1.5, () =>
      slots.forEach((i, k) => ([n.horde.x[i], n.horde.y[i]] = [x + spots[k][0], y + spots[k][1]])),
    );
    return slots.map((i) => 9999 - n.horde.grump[i]);
  };
  expect(herd(0)).toEqual([180, 0, 0, 0]);
  expect(herd(1)).toEqual([70, 70, 70, 0]);
});
