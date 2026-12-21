// Night 1's balance, plain and on Frost; balance.ts says how it is measured.
import { describe, expect, test } from "vitest";
import { END, LONG, RINGS, SEEDS, busy } from "./balance";
import { dodge, play, skilled, still } from "./bot";
import { GIFTS } from "./gifts";
import { COCOA, night, type Night } from "./night";
import { frost } from "./frost";
import { Opening, median } from "./opening";
import { PERKS, WORKSHOP, perks, type Perk } from "../home/perks";

describe.each(RINGS)("on ring %i", (ring) => {
  test("standing still falls asleep before 3:00, on all but one of five seeds", () => {
    const clocks = SEEDS.map((seed) => play(night(seed, ring), still, END).clock);
    expect(clocks.filter((clock) => clock < 180).length).toBeGreaterThanOrEqual(SEEDS.length - 1);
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
  test("loses cocoa on a third of the nights at least and falls asleep on one in ten at most", () => {
    expect(nights).toHaveLength(30); // the nights above ran: a filtered run fails here, not on balance
    expect(nights.filter((n) => n.cocoa < COCOA).length).toBeGreaterThanOrEqual(10);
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

// Frost, the opt-in harder night: more grump points and bigger waves within the spec's ranges, so a skilled player
// sleeps on 25 % to 55 % of night 1's: it is opt-in, and he has no perks.
describe("a skilled player on night 1 on Frost", () => {
  const nights: Night[] = [];
  test.each(RINGS.flatMap((ring) => Array.from({ length: 40 }, (_, i) => [ring, i + 1])))(
    "on ring %i, seed %i, plays the night",
    (ring, seed) => {
      const n = night(seed, ring);
      frost(n);
      nights.push(play(n, skilled(), LONG));
    },
  );
  test("falls asleep on 25 % to 55 %", () => {
    expect(nights).toHaveLength(80);
    const asleep = nights.filter((n) => n.asleep).length;
    expect(asleep).toBeGreaterThanOrEqual(20);
    expect(asleep).toBeLessThanOrEqual(44);
  });
});
