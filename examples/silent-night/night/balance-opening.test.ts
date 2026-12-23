// Night 1's first two minutes, over more nights than balance.test.ts plays whole: some 8 % cost a skilled player an early mug, and in 30 nights that is one or three by luck.
import { expect, test } from "vitest";
import { RINGS, busy } from "./balance";
import { play, skilled } from "./bot";
import { night } from "./night";
import { Opening } from "./opening";

const opening = new Opening();
const seeds = Array.from({ length: 60 }, (_, i) => i + 1);

test.each(RINGS.flatMap((ring) => seeds.map((seed) => [ring, seed])))(
  "a skilled player on ring %i, seed %i, plays to 2:01",
  (ring, seed) => {
    expect(play(night(seed, ring), opening.watch(skilled()), 121).clock).toBeGreaterThan(120);
  },
);
test("a skilled player has a busy first two minutes", () => busy(opening, 0.05));
