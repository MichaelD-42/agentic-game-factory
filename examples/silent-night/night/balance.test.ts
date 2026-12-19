// The balance sim: whole nights played headless at 60 Hz by scripted bots, seeded so every run replays.
import { describe, expect, test } from "vitest";
import { dodge, play, skilled, still } from "./bot";
import { GIFTS, type Upgrade } from "./gifts";
import { COCOA, night, type Night } from "./night";
import { frost } from "./frost";
import { Opening, median } from "./opening";
import { PERKS, WORKSHOP, perks, type Perk } from "../home/perks";
import type { King } from "./king";

const END = 300; // s: the night a dodging player must reach
const LONG = 600; // s: long enough to win or fall asleep
const SEEDS = [1, 2, 3, 4, 5];
const RINGS = [291, 567]; // the 480x270 view and the widest, 960x540

/** Holds the bars of a busy opening, on every night: grumps about him from the first minute, and a mug at risk by 2:00. */
function busy(opening: Opening) {
  const { seen, alone, lost } = opening.medians;
  expect.soft(seen[0], "grumps in view, minute 1").toBeGreaterThanOrEqual(3);
  expect.soft(seen[1], "grumps in view, minute 2").toBeGreaterThanOrEqual(5);
  expect.soft(alone[0], "share with none near, minute 1").toBeLessThanOrEqual(0.65);
  expect.soft(alone[1], "share with none near, minute 2").toBeLessThanOrEqual(0.55);
  expect.soft(lost, "nights a mug is lost before 2:00").toBeGreaterThanOrEqual(0.25);
  expect.soft(lost, "nights a mug is lost before 2:00").toBeLessThanOrEqual(0.85);
}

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
  test("loses cocoa on most nights and falls asleep on about one in three", () => {
    expect(nights).toHaveLength(30); // the nights above ran: a filtered run fails here, not on balance
    expect(nights.filter((n) => n.cocoa < COCOA).length).toBeGreaterThan(15);
    const asleep = nights.filter((n) => n.asleep).length;
    expect(asleep).toBeGreaterThanOrEqual(7);
    expect(asleep).toBeLessThanOrEqual(13);
  });
  test("has a busy first two minutes", () => busy(opening));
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
  test.each(RINGS.flatMap((ring) => Array.from({ length: 20 }, (_, i) => [ring, i + 1])))(
    "on ring %i, seed %i, plays the night",
    (ring, seed) => {
      nights.push(play(night(seed, ring), skilled(), LONG, GIFTS));
    },
  );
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
// sleeps on 40 % to 80 % of night 1's: it is opt-in, and he has no perks.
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
  test("falls asleep on 40 % to 80 %", () => {
    expect(nights).toHaveLength(80);
    const asleep = nights.filter((n) => n.asleep).length;
    expect(asleep).toBeGreaterThanOrEqual(32);
    expect(asleep).toBeLessThanOrEqual(64);
  });
});

// Each later night, with the elves the nights before it freed and no perks: it must pass night 1's bars. Its newest elf's
// gift must hold its own against the cookie cards, or its card is a trap: a replay with her freed takes it whenever offered.
const LATER: [number, string, Exclude<Upgrade, "cocoa">][] = [
  [1, "Choirmaster", "bells"], // the village, Aino freed; Eetu's bells
  [2, "Frost Grump", "icicle"], // the frozen lake, Aino and Eetu freed; Lumi's icicle
  [3, "Clockwork Colonel", "toy"], // the toy factory, Aino, Eetu and Lumi freed; Tähti's wind-up toy
];

const later = (played: number, seed: number, ring: number) => night(seed, ring, perks(), played, played);

describe.each(LATER)("the night after %i won ones, against the %s", (played, boss) => {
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
  test("a skilled player loses cocoa on most nights and falls asleep on 20 % to 50 %", () => {
    expect(nights).toHaveLength(80);
    expect(nights.filter((n) => n.cocoa < COCOA).length).toBeGreaterThan(40);
    const asleep = nights.filter((n) => n.asleep).length;
    expect(asleep).toBeGreaterThanOrEqual(16);
    expect(asleep).toBeLessThanOrEqual(40);
  });
  test("a skilled player has a busy first two minutes", () => busy(opening));
  test(`a skilled player calms the ${boss} in 20 to 40 s`, () => {
    expect(median(fights)).toBeGreaterThanOrEqual(20);
    expect(median(fights)).toBeLessThanOrEqual(40);
  });
});

describe.each(LATER)("the gifts of the night after %i won ones, against the %s", (played, _boss, gift) => {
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
    expect(taken.filter((n) => n.tiers[gift] > 0).length).toBeGreaterThanOrEqual(36); // all but a night that ends before it is offered
    expect(taken.filter((n) => n.asleep).length).toBeLessThanOrEqual(20);
  });
});

// Night 5, the ice castle, with all four elves freed and no perks: it must pass night 1's bars, and the King's three phases
// make the longest fight of the game.
describe("night 5, against the Humbug King", () => {
  const castle = (seed: number, ring: number) => night(seed, ring, perks(), 4, 4);
  describe.each(RINGS)("on ring %i", (ring) => {
    test.each(SEEDS)("standing still, seed %i, falls asleep before 3:00", (seed) => {
      expect(play(castle(seed, ring), still, END).clock).toBeLessThan(180);
    });
    test.each(SEEDS)("dodging, seed %i, is awake at 5:00", (seed) => {
      expect(play(castle(seed, ring), dodge, END).asleep).toBe(false);
    });
  });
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
  test("a skilled player loses cocoa on most nights and falls asleep on 20 % to 50 %", () => {
    expect(nights).toHaveLength(80);
    expect(nights.filter((n) => n.cocoa < COCOA).length).toBeGreaterThan(40);
    const asleep = nights.filter((n) => n.asleep).length;
    expect(asleep).toBeGreaterThanOrEqual(16);
    expect(asleep).toBeLessThanOrEqual(40);
  });
  test("a skilled player has a busy first two minutes", () => busy(opening));
  test("a skilled player calms the King in 45 to 75 s, each phase lasting at least 10 s", () => {
    expect(median(fights)).toBeGreaterThanOrEqual(45);
    expect(median(fights)).toBeLessThanOrEqual(75);
    for (const phase of phases) expect(median(phase)).toBeGreaterThanOrEqual(10);
  });
});
