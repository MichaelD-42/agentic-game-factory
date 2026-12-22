import { expect, test } from "vitest";
import { CAROLER, HUMBUG, NUTCRACKER, SNOWBALLER } from "./horde";
import { DRUMMER, SLEEPYHEAD } from "./kinds";
import { night, stepNight } from "./night";
import { frost, soldiers, spawnGap } from "./frost";
import { LATE, WAVES } from "./waves";

// The spec's ranges hold for each grump and each wave, not only for the levers: every minute's every kind of grump has
// 50 % to 80 % more grump points, and every minute's Humbugs and rows come 50 % to 100 % bigger.
test("on Frost every minute's grumps have 50 % to 80 % more grump points and its waves are 50 % to 100 % bigger", () => {
  const plain = night(1, 291);
  const icy = night(1, 291);
  frost(icy);
  for (const [minute, row] of WAVES.entries())
    for (const kind of [HUMBUG, NUTCRACKER, CAROLER, SNOWBALLER]) {
      plain.horde.tough = icy.horde.tough = row.tough;
      plain.horde.late = icy.horde.late = minute < LATE ? 100 : plain.place.late;
      const more = icy.horde.points(kind) / plain.horde.points(kind);
      expect(more, `minute ${minute}, kind ${kind}`).toBeGreaterThanOrEqual(1.5);
      expect(more, `minute ${minute}, kind ${kind}`).toBeLessThanOrEqual(1.8);
    }
  for (const [minute, row] of WAVES.entries()) {
    const humbugs = spawnGap(plain, row.gap) / spawnGap(icy, row.gap);
    for (const bigger of [humbugs, soldiers(icy, row.soldiers) / soldiers(plain, row.soldiers)]) {
      if (!Number.isFinite(bigger)) continue; // no rows yet this minute
      expect(bigger, `minute ${minute}`).toBeGreaterThanOrEqual(1.5 - 1e-9);
      expect(bigger, `minute ${minute}`).toBeLessThanOrEqual(2);
    }
  }
});

test("on Frost he sets out with three mugs fewer, and night 1 has the Drummer and the Sleepyhead of later nights", () => {
  const met = (icy: boolean) => {
    const n = night(1, 291);
    if (icy) frost(n);
    n.safe = 1e9;
    n.joy = -Infinity;
    const kinds = new Set<number>();
    const crew = () => [DRUMMER, SLEEPYHEAD].map((kind) => kinds.has(kind));
    const { cocoa: mugs } = n;
    while (n.clock < 240 && crew().includes(false)) {
      stepNight(n, 0, 0, 1 / 60);
      n.horde.kind.forEach((kind, i) => n.horde.alive[i] && kinds.add(kind));
      n.horde.alive.fill(0); // seen: 200 at once would only cost time
    }
    return { mugs, crew: crew() };
  };
  const plain = met(false);
  expect(plain.crew).toEqual([false, false]);
  expect(met(true)).toEqual({ mugs: plain.mugs - 3, crew: [true, true] });
});
