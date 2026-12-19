import { expect, test } from "vitest";
import { CAROLER, HUMBUG, NUTCRACKER, SNOWBALLER } from "./horde";
import { night } from "./night";
import { frost, soldiers, spawnGap } from "./frost";
import { LATE, WAVES } from "./waves";

// The spec's ranges hold for each grump and each wave, not only for the levers: every minute's every kind of grump has
// 30 % to 60 % more grump points, and every minute's Humbugs and rows come 20 % to 50 % bigger.
test("on Frost every minute's grumps have 30 % to 60 % more grump points and its waves are 20 % to 50 % bigger", () => {
  const plain = night(1, 291);
  const icy = night(1, 291);
  frost(icy);
  for (const [minute, row] of WAVES.entries())
    for (const kind of [HUMBUG, NUTCRACKER, CAROLER, SNOWBALLER]) {
      plain.horde.tough = icy.horde.tough = row.tough;
      plain.horde.late = icy.horde.late = minute < LATE ? 100 : plain.place.late;
      const more = icy.horde.points(kind) / plain.horde.points(kind);
      expect(more, `minute ${minute}, kind ${kind}`).toBeGreaterThanOrEqual(1.3);
      expect(more, `minute ${minute}, kind ${kind}`).toBeLessThanOrEqual(1.6);
    }
  for (const [minute, row] of WAVES.entries()) {
    const humbugs = spawnGap(plain, row.gap) / spawnGap(icy, row.gap);
    for (const bigger of [humbugs, soldiers(icy, row.soldiers) / soldiers(plain, row.soldiers)]) {
      if (!Number.isFinite(bigger)) continue; // no rows yet this minute
      expect(bigger, `minute ${minute}`).toBeGreaterThanOrEqual(1.2);
      expect(bigger, `minute ${minute}`).toBeLessThanOrEqual(1.5);
    }
  }
});
