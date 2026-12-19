import { expect, test } from "vitest";
import { night, stepNight, type Night } from "./night";
import { TOP } from "./gifts";
import { GENERAL } from "./horde";
import { perks } from "../home/perks";

const STEP = 1 / 60;

function run(n: Night, seconds: number, each: () => void) {
  for (let t = 0; t < seconds; t += STEP) {
    n.cookies.wait = 999; // only the reindeer work here
    each();
    stepNight(n, 0, 0, STEP);
  }
}

test("Reindeer herd: three gallop abreast; the first calms all it touches as hard as the plain Reindeer, the two beside it 11 grump points each of the rest", () => {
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
      [-100, 12], // off the middle line, within the first one's reach
      [200, 20], // a wide boss there too
    ];
    const slots = spots.map(([dx, dy]) => n.horde.spawnAt(x + dx, y + dy));
    n.horde.kind[slots[5]] = GENERAL;
    n.horde.big = 24; // the Humbug King's
    n.horde.grump.fill(9999);
    run(n, 1.5, () =>
      slots.forEach((i, k) => ([n.horde.x[i], n.horde.y[i]] = [x + spots[k][0], y + spots[k][1]])),
    );
    return slots.map((i) => 9999 - n.horde.grump[i]);
  };
  expect(herd(0)).toEqual([36, 0, 0, 0, 36, 36]);
  expect(herd(1)).toEqual([36, 11, 11, 0, 36, 36]);
});

test("Reindeer herd: only the grumps on the first one's line flash white", () => {
  const n = night(1, 291, { ...perks(), reindeer: 1, scarf: 1 });
  n.tiers.reindeer = TOP;
  n.tiers.herd = 1;
  const { x, y } = n.wichtel;
  const slots = [n.horde.spawnAt(x + 60, y), n.horde.spawnAt(x - 150, y + 24)];
  n.horde.grump.fill(999);
  const flashed = new Set<number>();
  for (let t = 0; t < 1.5; t += STEP) {
    n.reindeer.step(n.wichtel, n.horde, n.dropped, n.tiers, STEP);
    for (const i of slots) if (n.horde.flash[i] > 0) flashed.add(i);
  }
  expect(n.horde.grump[slots[1]]).toBe(999 - 11);
  expect([...flashed]).toEqual([slots[0]]);
});
