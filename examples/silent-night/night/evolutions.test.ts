import { expect, test } from "vitest";
import { night, pick } from "./night";
import { TOP, levelUp, owned } from "./gifts";
import { perks } from "../home/perks";

const FAR = 2000; // the ring: the night's first Humbugs stay out of the way

/** The spec's nine evolutions: each one's gift and the lever or passive it pairs with. */
const PAIRS = [
  ["fight", "hug", "count"],
  ["parade", "toy", "count"],
  ["blizzard", "icicle", "quick"],
  ["whirl", "cane", "quick"],
  ["lights", "aura", "power"],
  ["sleigh", "bells", "power"],
  ["herd", "reindeer", "scarf"],
  ["northstar", "star", "lantern"],
  ["garland", "baubles", "sock"],
] as const;

test("an evolution is in every offer once its gift is at tier 5 and its partner taken at any tier, never before, and gone once taken", () => {
  for (const [e, g, p] of PAIRS) {
    const n = night(
      3,
      FAR,
      { ...perks(), baubles: 1, star: 1, reindeer: 1, scarf: 1, lantern: 1, sock: 1 },
      4,
    );
    const tiers = n.tiers as Record<string, number>;
    const offers = () => {
      let seen = 0;
      for (let k = 0; k < 20; k++) {
        levelUp(n);
        if ((n.offer as string[]).includes(e)) seen++;
        n.offer.length = 0;
      }
      return seen;
    };
    tiers[g] = TOP;
    tiers[p] = 0;
    expect(offers(), `${e} without ${p}`).toBe(0);
    tiers[g] = TOP - 1;
    tiers[p] = TOP;
    expect(offers(), `${e} with ${g} at 4`).toBe(0);
    tiers[g] = TOP;
    tiers[p] = 1;
    expect(offers(), e).toBe(20);
    const slots = owned(n);
    levelUp(n);
    pick(n, (n.offer as string[]).indexOf(e));
    expect(tiers[e], e).toBe(1);
    expect(owned(n), `${e} takes its gift's slot`).toBe(slots);
    expect(offers(), `${e} once taken`).toBe(0);
  }
});
