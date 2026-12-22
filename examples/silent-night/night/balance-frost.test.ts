// Night 1's balance on Frost; balance.ts says how it is measured.
import { describe, expect, test } from "vitest";
import { LONG, RINGS } from "./balance";
import { play, skilled } from "./bot";
import { night, type Night } from "./night";
import { frost } from "./frost";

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
