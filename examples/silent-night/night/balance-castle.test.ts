import { describe, expect, test } from "vitest";
import { END, LONG, RINGS, SEEDS, busy, dodging, clumsyNight } from "./balance";
import { play, skilled, still } from "./bot";
import type { King } from "./king";
import { night, type Night } from "./night";
import { Opening, median } from "./opening";
import { perks } from "../home/perks";
import { nth } from "../home/nights";

// The last night, the ice castle, with all five elves freed and no perks: it must pass night 1's bars, and the King's three phases
// make the longest fight of the game.
describe("the castle, against the Humbug King", () => {
  const castle = (seed: number, ring: number) => night(seed, ring, perks(), 5, nth("castle"));
  describe.each(RINGS)("on ring %i", (ring) => {
    test.each(SEEDS)("standing still, seed %i, falls asleep before 3:00", (seed) => {
      expect(play(castle(seed, ring), still, END).clock).toBeLessThan(180);
    });
  });
  dodging(castle);
  const nights: Night[] = [];
  const fights: number[] = []; // s from the King waking to his smile
  const phases: number[][] = [[], [], []]; // s each phase of a won fight lasted
  const opening = new Opening();
  test.each(RINGS.flatMap((ring) => Array.from({ length: 40 }, (_, i) => [ring, i + 1])))(
    "a skilled player on ring %i, seed %i, plays the night",
    (ring, seed) => {
      const bot = opening.watch(skilled());
      const starts: number[] = []; // when each phase began
      const n = play(
        castle(seed, ring),
        (m) => {
          const { phase } = m.general as King;
          if (m.general.slot >= 0 && starts.length < phase) starts.push(m.clock);
          return bot(m);
        },
        LONG,
      );
      nights.push(n);
      if (starts.length === 0) return;
      fights.push(n.won ? n.clock - starts[0] : Infinity);
      if (n.won) starts.forEach((start, k) => phases[k].push((starts[k + 1] ?? n.clock) - start));
    },
  );
  test("a skilled player falls asleep on 35 % at most", () => {
    expect(nights).toHaveLength(80);
    expect(nights.filter((n) => n.asleep).length).toBeLessThanOrEqual(28);
  });
  test("a skilled player has a busy first two minutes", () => busy(opening));
  test("a skilled player calms the King in 45 to 75 s, each phase lasting at least 10 s", () => {
    expect(median(fights)).toBeGreaterThanOrEqual(45);
    expect(median(fights)).toBeLessThanOrEqual(75);
    for (const phase of phases) expect(median(phase)).toBeGreaterThanOrEqual(10);
  });
});

clumsyNight("castle", 3, 16);
