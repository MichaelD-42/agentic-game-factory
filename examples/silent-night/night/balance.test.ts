// Night 1's balance; balance.ts says how it is measured, balance-gifts and balance-frost have the rest of night 1.
import { describe, expect, test } from "vitest";
import { END, LONG, RINGS, SEEDS, busy, clumsyNight } from "./balance";
import { dodge, play, skilled, still } from "./bot";
import { night, type Night } from "./night";
import { Opening, median } from "./opening";
import { PERKS, WORKSHOP, type Perk } from "../home/perks";

describe.each(RINGS)("on ring %i", (ring) => {
  test("standing still falls asleep before 3:00, on three of five seeds", () => {
    const clocks = SEEDS.map((seed) => play(night(seed, ring), still, END).clock);
    expect(clocks.filter((clock) => clock < 180).length).toBeGreaterThanOrEqual(SEEDS.length - 2);
  });
  test.each(SEEDS)("dodging, seed %i, is awake at 5:00", (seed) => {
    expect(play(night(seed, ring), dodge, END).asleep).toBe(false);
  });
});

// A skilled player's nights, pooled over both rings: fewer seeds would measure luck. The person's call after watching children play (2026-12-21): the first night is gentle, so a skilled player all but always stays awake.
describe("a skilled player", () => {
  const nights: Night[] = [];
  const fights: number[] = []; // s from the General waking to his smile
  const opening = new Opening();
  test.each(RINGS.flatMap((ring) => Array.from({ length: 15 }, (_, i) => [ring, i + 1])))(
    "on ring %i, seed %i, plays the night",
    (ring, seed) => {
      const bot = opening.watch(skilled());
      let woke = 0;
      const n = play(
        night(seed, ring),
        (m) => {
          if (m.general.slot >= 0) woke ||= m.clock;
          return bot(m);
        },
        LONG,
      );
      nights.push(n);
      if (woke > 0) fights.push(n.won ? n.clock - woke : Infinity); // a fight he lost is longer than any he won
    },
  );
  test("falls asleep on one night in ten at most", () => {
    expect(nights).toHaveLength(30); // the nights above ran: a filtered run fails here, not on balance
    const asleep = nights.filter((n) => n.asleep).length;
    expect(asleep).toBeLessThanOrEqual(3);
  });
  test("has a busy first two minutes", () => busy(opening, 0.05));
  // The person's call (2026-12-04): one night's crumbs bought far too much in the hut.
  test("buys everything in the hut in 15 to 25 nights of his median crumbs, the Workshop alone in 4 to 8", () => {
    const kept = median(nights.map((n) => n.crumbs + (n.won ? n.dropped.lying : 0))); // a won night's still flying to him count
    const takes = (items: readonly Perk[]) =>
      items.flatMap((k): number[] => [...PERKS[k]]).reduce((sum, price) => sum + price, 0) / kept;
    expect(takes(Object.keys(PERKS) as Perk[])).toBeGreaterThanOrEqual(15);
    expect(takes(Object.keys(PERKS) as Perk[])).toBeLessThanOrEqual(25);
    expect(takes(WORKSHOP)).toBeGreaterThanOrEqual(4);
    expect(takes(WORKSHOP)).toBeLessThanOrEqual(8);
  });
  test("calms the General in 20 to 40 s", () => {
    expect(median(fights)).toBeGreaterThanOrEqual(20);
    expect(median(fights)).toBeLessThanOrEqual(40);
  });
});

clumsyNight("woods", 14, 36);
