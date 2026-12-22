// The balance sim: whole nights played headless at 60 Hz by scripted bots, seeded so every run replays. One test file a
// night, so they run side by side: this one holds what they share.
import { describe, expect, test } from "vitest";
import { dodge, play, skilled, still } from "./bot";
import { clumsy } from "./clumsy";
import { GIFTS, type Upgrade } from "./gifts";
import { night, type Night } from "./night";
import { Opening, median } from "./opening";
import { perks } from "../home/perks";
import { freed } from "../home/elves";
import { nth, type Ground } from "../home/nights";

export const END = 300; // s: the night a dodging player must reach
export const LONG = 600; // s: long enough to win or fall asleep
export const SEEDS = [1, 2, 3, 4, 5];
export const RINGS = [291, 567]; // the 480x270 view and the widest, 960x540

/** Holds the bars of a busy opening, on every night: grumps about him from the first minute, and a mug at risk by 2:00 (`least` of the nights). */
export function busy(opening: Opening, least = 0.1) {
  const { seen, alone, lost } = opening.medians;
  expect.soft(seen[0], "grumps in view, minute 1").toBeGreaterThanOrEqual(3);
  expect.soft(seen[1], "grumps in view, minute 2").toBeGreaterThanOrEqual(5);
  expect.soft(alone[0], "share with none near, minute 1").toBeLessThanOrEqual(0.65);
  expect.soft(alone[1], "share with none near, minute 2").toBeLessThanOrEqual(0.65); // a tide's breather falls in it
  expect.soft(lost, "nights a mug is lost before 2:00").toBeGreaterThanOrEqual(least);
  expect.soft(lost, "nights a mug is lost before 2:00").toBeLessThanOrEqual(0.85);
}

/** A player who only dodges, and delivers nothing, is awake at 5:00 on eight tries of ten: the later nights' throwers get him now
 * and then. */
export function dodging(start: (seed: number, ring: number) => Night) {
  const awake: boolean[] = [];
  test.each(RINGS.flatMap((ring) => SEEDS.map((seed) => [ring, seed])))(
    "a dodging player on ring %i, seed %i, plays to 5:00",
    (ring, seed) => {
      awake.push(!play(start(seed, ring), dodge, END).asleep);
    },
  );
  test("a dodging player is awake at 5:00 on eight tries of ten", () => {
    expect(awake).toHaveLength(10);
    expect(awake.filter(Boolean).length).toBeGreaterThanOrEqual(8);
  });
}

/** A clumsy player, who stands for a child, wins some of a night's tries from the hut he starts with, never all: the nights
 * must stay winnable for the players the person built them for (2026-12-22). */
export function clumsyNight(place: Ground, least: number, most: number) {
  describe(`a clumsy player in the ${place}`, () => {
    const nights: Night[] = [];
    test.each(RINGS.flatMap((ring) => Array.from({ length: 20 }, (_, i) => [ring, i + 1])))(
      "on ring %i, seed %i, plays it",
      (ring, seed) => {
        nights.push(play(later(place, seed, ring), clumsy(seed), LONG));
      },
    );
    test(`wins ${least} to ${most} of 40`, () => {
      expect(nights).toHaveLength(40);
      const won = nights.filter((n) => n.won).length;
      expect(won).toBeGreaterThanOrEqual(least);
      expect(won).toBeLessThanOrEqual(most);
    });
  });
}

/** The night in `place` with the elves the nights before it free, and `more`. */
const later = (place: Ground, seed: number, ring: number, more = 0) =>
  night(seed, ring, perks(), freed((1 << nth(place)) - 1) + more, nth(place));

/** Each later night, with the elves the nights before it freed and no perks: it must pass night 1's bars. Its newest elf's
 * gift must hold its own against the cookie cards, or its card is a trap: a replay with her freed takes it whenever offered. */
export function laterNight(place: Ground, boss: string) {
  describe(`the ${place}, against the ${boss}`, () => {
    describe.each(RINGS)("on ring %i", (ring) => {
      test.each(SEEDS)("standing still, seed %i, falls asleep before 3:00", (seed) => {
        expect(play(later(place, seed, ring), still, END).clock).toBeLessThan(180);
      });
    });
    dodging((seed, ring) => later(place, seed, ring));
    const nights: Night[] = [];
    const fights: number[] = []; // s from the boss waking to his smile
    const opening = new Opening();
    test.each(RINGS.flatMap((ring) => Array.from({ length: 40 }, (_, i) => [ring, i + 1])))(
      "a skilled player on ring %i, seed %i, plays the night",
      (ring, seed) => {
        const bot = opening.watch(skilled());
        let woke = 0;
        const n = play(
          later(place, seed, ring),
          (m) => {
            if (m.general.slot >= 0) woke ||= m.clock;
            return bot(m);
          },
          LONG,
        );
        nights.push(n);
        if (woke > 0) fights.push(n.won ? n.clock - woke : Infinity);
      },
    );
    test("a skilled player falls asleep on 25 % at most", () => {
      expect(nights).toHaveLength(80);
      expect(nights.filter((n) => n.asleep).length).toBeLessThanOrEqual(20);
    });
    test("a skilled player has a busy first two minutes", () => busy(opening));
    test(`a skilled player calms the ${boss} in 20 to 40 s`, () => {
      expect(median(fights)).toBeGreaterThanOrEqual(20);
      expect(median(fights)).toBeLessThanOrEqual(40);
    });
  });
}

/** And its gifts: new ones first, and the elf's own it frees. */
export function laterGifts(place: Ground, boss: string, gift: Exclude<Upgrade, "cocoa">) {
  describe(`the gifts of the ${place}, against the ${boss}`, () => {
    const gifted: Night[] = [];
    const taken: Night[] = [];
    // One night a test: three under one timeout ran past it on a busy machine.
    describe.each(RINGS)("on ring %i", (ring) => {
      const seeds = Array.from({ length: 20 }, (_, i) => i + 1);
      test.each(seeds)("a skilled player who takes new gifts first, seed %i, plays the night", (seed) => {
        gifted.push(play(later(place, seed, ring), skilled(), LONG, GIFTS));
      });
      test.each(seeds)(
        `a skilled player who takes the ${gift}, seed %i, replays the night, her freed`,
        (seed) => {
          taken.push(play(later(place, seed, ring, 1), skilled(), LONG, [gift]));
        },
      );
    });
    test("a skilled player who takes new gifts first falls asleep on at most half the nights", () => {
      expect(gifted).toHaveLength(40);
      expect(gifted.filter((n) => n.asleep).length).toBeLessThanOrEqual(20);
    });
    test(`with her freed, a skilled player who takes the ${gift} whenever offered falls asleep on at most half the nights`, () => {
      expect(taken).toHaveLength(40);
      const long = taken.filter((n) => n.clock >= 255 || n.tiers[gift] > 0); // a night won sooner can end before it is offered
      expect(long.length).toBeGreaterThanOrEqual(30);
      expect(long.filter((n) => n.tiers[gift] > 0).length).toBeGreaterThanOrEqual(0.9 * long.length);
      expect(taken.filter((n) => n.asleep).length).toBeLessThanOrEqual(20);
    });
  });
}
