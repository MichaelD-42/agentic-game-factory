// The balance sim: whole nights played headless at 60 Hz by scripted bots, seeded so every run replays. One test file a
// night, so they run side by side: this one holds what they share.
import { describe, expect, test } from "vitest";
import { dodge, play, skilled, still } from "./bot";
import { GIFTS, type Upgrade } from "./gifts";
import { COCOA, night, type Night } from "./night";
import { Opening, median } from "./opening";
import { perks } from "../home/perks";

export const END = 300; // s: the night a dodging player must reach
export const LONG = 600; // s: long enough to win or fall asleep
export const SEEDS = [1, 2, 3, 4, 5];
export const RINGS = [291, 567]; // the 480x270 view and the widest, 960x540

/** Holds the bars of a busy opening, on every night: grumps about him from the first minute, and a mug at risk by 2:00 (`least` of the nights). */
export function busy(opening: Opening, least = 0.25) {
  const { seen, alone, lost } = opening.medians;
  expect.soft(seen[0], "grumps in view, minute 1").toBeGreaterThanOrEqual(3);
  expect.soft(seen[1], "grumps in view, minute 2").toBeGreaterThanOrEqual(5);
  expect.soft(alone[0], "share with none near, minute 1").toBeLessThanOrEqual(0.65);
  expect.soft(alone[1], "share with none near, minute 2").toBeLessThanOrEqual(0.55);
  expect.soft(lost, "nights a mug is lost before 2:00").toBeGreaterThanOrEqual(least);
  expect.soft(lost, "nights a mug is lost before 2:00").toBeLessThanOrEqual(0.85);
}

const later = (played: number, seed: number, ring: number) => night(seed, ring, perks(), played, played);

/** Each later night, with the elves the nights before it freed and no perks: it must pass night 1's bars. Its newest elf's
 * gift must hold its own against the cookie cards, or its card is a trap: a replay with her freed takes it whenever offered. */
export function laterNight(played: number, boss: string) {
  describe(`the night after ${played} won ones, against the ${boss}`, () => {
    describe.each(RINGS)("on ring %i", (ring) => {
      test.each(SEEDS)("standing still, seed %i, falls asleep before 3:00", (seed) => {
        expect(play(later(played, seed, ring), still, END).clock).toBeLessThan(180);
      });
      test.each(SEEDS)("dodging, seed %i, is awake at 5:00", (seed) => {
        expect(play(later(played, seed, ring), dodge, END).asleep).toBe(false);
      });
    });
    const nights: Night[] = [];
    const fights: number[] = []; // s from the boss waking to his smile
    const opening = new Opening();
    test.each(RINGS.flatMap((ring) => Array.from({ length: 40 }, (_, i) => [ring, i + 1])))(
      "a skilled player on ring %i, seed %i, plays the night",
      (ring, seed) => {
        const bot = opening.watch(skilled());
        let woke = 0;
        const n = play(
          later(played, seed, ring),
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
    test("a skilled player loses cocoa on most nights and falls asleep on 4 % to 25 %", () => {
      expect(nights).toHaveLength(80);
      expect(nights.filter((n) => n.cocoa < COCOA).length).toBeGreaterThan(40);
      const asleep = nights.filter((n) => n.asleep).length;
      expect(asleep).toBeGreaterThanOrEqual(3);
      expect(asleep).toBeLessThanOrEqual(20);
    });
    test("a skilled player has a busy first two minutes", () => busy(opening));
    test(`a skilled player calms the ${boss} in 20 to 40 s`, () => {
      expect(median(fights)).toBeGreaterThanOrEqual(20);
      expect(median(fights)).toBeLessThanOrEqual(40);
    });
  });
}

/** And its gifts: new ones first, and the elf's own it frees. */
export function laterGifts(played: number, boss: string, gift: Exclude<Upgrade, "cocoa">) {
  describe(`the gifts of the night after ${played} won ones, against the ${boss}`, () => {
    const gifted: Night[] = [];
    const taken: Night[] = [];
    // One night a test: three under one timeout ran past it on a busy machine.
    describe.each(RINGS)("on ring %i", (ring) => {
      const seeds = Array.from({ length: 20 }, (_, i) => i + 1);
      test.each(seeds)("a skilled player who takes new gifts first, seed %i, plays the night", (seed) => {
        gifted.push(play(later(played, seed, ring), skilled(), LONG, GIFTS));
      });
      test.each(seeds)(
        `a skilled player who takes the ${gift}, seed %i, replays the night, her freed`,
        (seed) => {
          taken.push(play(night(seed, ring, perks(), played + 1, played), skilled(), LONG, [gift]));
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
