// The balance sim: whole nights played headless at 60 Hz by scripted bots, seeded so every run replays.
import { describe, expect, test } from "vitest";
import { MAX } from "./horde";
import { play, skilled, type Bot } from "./bot";
import { GIFTS } from "./gifts";
import { COCOA, night, type Night } from "./night";

const END = 300; // s: the night a dodging player must reach
const LONG = 600; // s: long enough to win or fall asleep
const SEEDS = [1, 2, 3, 4, 5];
const RINGS = [291, 567]; // the 480x270 view and the widest, 960x540
const REACH = 90; // px within which the dodging bot heeds a grump

const still: Bot = () => [0, 0];

/** Walks away from every grumpy slot within REACH, each weighted by inverse squared distance; stands when none is near. */
const dodge: Bot = ({ wichtel: w, horde }) => {
  let mx = 0;
  let my = 0;
  for (let i = 0; i < MAX; i++) {
    if (!horde.grumpy(i)) continue;
    const dx = w.x - horde.x[i];
    const dy = w.y - horde.y[i];
    const d2 = dx * dx + dy * dy;
    if (d2 > REACH * REACH) continue;
    mx += dx / d2;
    my += dy / d2;
  }
  const len = Math.hypot(mx, my) || 1; // full speed: walk() clamps input down, never up
  return [mx / len, my / len];
};

describe.each(RINGS)("on ring %i", (ring) => {
  test.each(SEEDS)("standing still, seed %i, falls asleep before 3:00", (seed) => {
    expect(play(night(seed, ring), still, END).clock).toBeLessThan(180);
  });
  test.each(SEEDS)("dodging, seed %i, is awake at 5:00", (seed) => {
    expect(play(night(seed, ring), dodge, END).asleep).toBe(false);
  });
});

// A skilled player's nights, pooled over both rings: fewer seeds would measure luck. The person's pick (2026-12-04): he loses about one in three.
describe("a skilled player", () => {
  const nights: Night[] = [];
  const fights: number[] = []; // s from the General waking to his smile
  test.each(RINGS.flatMap((ring) => Array.from({ length: 15 }, (_, i) => [ring, i + 1])))(
    "on ring %i, seed %i, plays the night",
    (ring, seed) => {
      const bot = skilled();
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
  test("loses cocoa on most nights and falls asleep on about one in three", () => {
    expect(nights).toHaveLength(30); // the nights above ran: a filtered run fails here, not on balance
    expect(nights.filter((n) => n.cocoa < COCOA).length).toBeGreaterThan(15);
    const asleep = nights.filter((n) => n.asleep).length;
    expect(asleep).toBeGreaterThanOrEqual(7);
    expect(asleep).toBeLessThanOrEqual(13);
  });
  test("calms the General in 20 to 40 s", () => {
    const median = fights.sort((a, b) => a - b)[Math.floor(fights.length / 2)];
    expect(median).toBeGreaterThanOrEqual(20);
    expect(median).toBeLessThanOrEqual(40);
  });
});

// A weak gift is a trap card: it takes the place of a cookie upgrade and loses the night.
describe("a skilled player who takes new gifts first", () => {
  const nights: Night[] = [];
  test.each(RINGS.flatMap((ring) => Array.from({ length: 10 }, (_, i) => [ring, i + 1])))(
    "on ring %i, seed %i, plays the night",
    (ring, seed) => {
      nights.push(play(night(seed, ring), skilled(), LONG, GIFTS));
    },
  );
  test("falls asleep on at most one night in three", () => {
    expect(nights).toHaveLength(20);
    expect(nights.filter((n) => n.asleep).length).toBeLessThanOrEqual(6);
  });
});
