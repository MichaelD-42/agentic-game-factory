import { expect, test } from "vitest";
import { night, stepNight } from "./night";
import { perks } from "../home/perks";

const STEP = 1 / 60;
const FAR = 2000; // the ring: the night's first Humbugs stay out of the way

test("the icicle is in the pool only once Lumi is freed by a third won night", () => {
  expect(night(1, FAR, perks(), 2).pool).not.toContain("icicle");
  expect(night(1, FAR, perks(), 3).pool).toContain("icicle");
});

/** A night with only the icicle at `tier` at work. */
function icy(tier: number) {
  const n = night(1, FAR, perks(), 3);
  n.tiers.icicle = tier;
  n.safe = 999;
  n.spawnIn = 999;
  n.cookies.wait = 999;
  n.joy = -Infinity;
  return n;
}

test("every 1.2 s an icicle flies the way he walks, through each grump on its line, 8 grump points a tier", () => {
  const n = icy(2);
  const { y } = n.wichtel;
  const a = n.horde.spawnAt(n.wichtel.x, y - 40); // up, the way he walks
  const b = n.horde.spawnAt(n.wichtel.x, y - 80); // behind the first, on the same line
  const aside = n.horde.spawnAt(n.wichtel.x + 60, y); // the way he faces, not the way he walks
  n.horde.grump[a] = n.horde.grump[b] = n.horde.grump[aside] = 99;
  const hits: number[] = [];
  for (let t = 0; t < 2.7; t += STEP) {
    for (const [i, dy] of [
      [a, 40],
      [b, 80],
    ]) {
      n.horde.x[i] = n.wichtel.x; // walking with him, on his line
      n.horde.y[i] = n.wichtel.y - dy;
    }
    n.horde.x[aside] = n.wichtel.x + 60;
    n.horde.y[aside] = n.wichtel.y;
    const grump = n.horde.grump[a];
    stepNight(n, t < 0.1 ? 1 : 0, -1, STEP); // a touch right first, so he faces that way, then up
    if (n.horde.grump[a] < grump) hits.push(n.clock);
  }
  expect(hits.length).toBeGreaterThanOrEqual(2);
  expect(hits[1] - hits[0]).toBeCloseTo(1.2, 1);
  expect(99 - n.horde.grump[a]).toBe(hits.length * 2 * 8);
  expect(n.horde.grump[b]).toBe(n.horde.grump[a]); // straight through the first to the second
  expect(n.horde.grump[aside]).toBe(99);
});

test("the icicle calms a Humbug walking in at him", () => {
  const n = icy(1);
  const i = n.horde.spawnAt(n.wichtel.x + 100, n.wichtel.y);
  for (let t = 0; t < 4 && n.horde.grumpy(i); t += STEP) stepNight(n, 0.01, 0, STEP);
  expect(n.horde.grumpy(i)).toBe(false);
});

test("Blizzard: each throw is a fan of three icicles, each through every grump on its own line", () => {
  const n = icy(5);
  n.tiers.quick = 5;
  n.tiers.blizzard = 1;
  const { x, y } = n.wichtel;
  const ahead = n.horde.spawnAt(x + 60, y); // the middle icicle's line, the way he faces
  n.horde.grump[ahead] = 999;
  const flying = () => Array.from(n.icicle.out as ArrayLike<number>).filter((out) => out >= 0).length;
  let most = 0;
  for (let t = 0; t < 1; t += STEP) {
    [n.horde.x[ahead], n.horde.y[ahead]] = [x + 60, y];
    stepNight(n, 0, 0, STEP);
    most = Math.max(most, flying());
  }
  expect(most).toBe(3);
  const ways = [0, 1, 2].map((k) => Math.atan2(n.icicle.dy[k], n.icicle.dx[k])).sort((a, b) => a - b);
  expect(ways[1]).toBeCloseTo(0, 5); // at the grump ahead
  expect(ways[2] - ways[1]).toBeGreaterThan(0.1); // the others fan out either side
  expect(ways[1] - ways[0]).toBeCloseTo(ways[2] - ways[1], 5);
  expect(999 - n.horde.grump[ahead]).toBeGreaterThanOrEqual(5 * 8); // a fan sends no weaker icicle
});
