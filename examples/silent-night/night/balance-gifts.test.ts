// Night 1's balance for a player who takes new gifts first; balance.ts says how it is measured.
import { describe, expect, test } from "vitest";
import { LONG, RINGS } from "./balance";
import { play, skilled } from "./bot";
import { GIFTS } from "./gifts";
import { night, type Night } from "./night";
import { median } from "./opening";
import { perks } from "../home/perks";

// A weak gift is a trap card: it takes the place of a cookie upgrade and loses the night.
describe("a skilled player who takes new gifts first", () => {
  const nights: Night[] = [];
  const fights: number[] = []; // s from the General waking to his smile
  test.each(RINGS.flatMap((ring) => Array.from({ length: 20 }, (_, i) => [ring, i + 1])))(
    "on ring %i, seed %i, plays the night",
    (ring, seed) => {
      const bot = skilled();
      let woke = 0;
      const watch = (m: Night) => {
        if (m.general.slot >= 0) woke ||= m.clock;
        return bot(m);
      };
      const n = play(night(seed, ring), watch, LONG, GIFTS);
      nights.push(n);
      if (woke > 0) fights.push(n.won ? n.clock - woke : Infinity);
    },
  );
  // Gift cards melted the General in a median 10 s before his bar had a shortest time (2026-12-20).
  test("calms the General in 20 to 40 s", () => {
    expect(median(fights)).toBeGreaterThanOrEqual(20);
    expect(median(fights)).toBeLessThanOrEqual(40);
  });
  test("falls asleep on at most half the nights", () => {
    expect(nights).toHaveLength(40);
    expect(nights.filter((n) => n.asleep).length).toBeLessThanOrEqual(20);
  });
});

// The Workshop's gifts must not be trap cards either: with every Workshop skill bought, gifts first keeps the bar above.
describe("a skilled player with the whole Workshop bought who takes new gifts first", () => {
  const nights: Night[] = [];
  const workshop = { ...perks(), baubles: 1, star: 1, reindeer: 1, scarf: 1, lantern: 1, sock: 1 };
  test.each(RINGS.flatMap((ring) => Array.from({ length: 20 }, (_, i) => [ring, i + 1])))(
    "on ring %i, seed %i, plays the night",
    (ring, seed) => {
      nights.push(play(night(seed, ring, workshop), skilled(), LONG, GIFTS));
    },
  );
  test("falls asleep on at most half the nights, having taken a Workshop gift on most", () => {
    expect(nights).toHaveLength(40);
    expect(
      nights.filter((n) => n.tiers.baubles + n.tiers.star + n.tiers.reindeer > 0).length,
    ).toBeGreaterThan(30);
    expect(nights.filter((n) => n.asleep).length).toBeLessThanOrEqual(20);
  });
});
