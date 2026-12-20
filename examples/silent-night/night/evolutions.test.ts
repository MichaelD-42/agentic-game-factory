import { describe, expect, test } from "vitest";
import { skilled } from "./bot";
import { night, pick, stepNight } from "./night";
import { TOP, levelUp, owned, type Evolution, type GIFTS, type Tiers } from "./gifts";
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

/** Grump points a second the tier-5 gift `g`, its partner `p` at 1, aims at the grumps of night `played` from 1:30 until the
 * boss wakes or 5:00, evolved into `e` or not, round a skilled player who walks. Cookies alone calm: the gift's own points are counted,
 * never taken, so both meet the same supply of grumps; taken, a tier-5 gift already calms nearly all that come. */
function walking(
  [e, g, p]: readonly [Evolution, (typeof GIFTS)[number], keyof Tiers],
  evolved: boolean,
  played: number,
  ring: number,
  seed: number,
) {
  const shop = { ...perks(), baubles: 1, star: 1, reindeer: 1, scarf: 1, lantern: 1, sock: 1 };
  const n = night(seed, ring, shop, 4, played);
  Object.assign(n.tiers, { count: 2, power: 3, quick: 2 });
  n.tiers[p] = Math.max(1, n.tiers[p]);
  n.tiers[g] = TOP;
  n.tiers[e] = evolved ? 1 : 0;
  n.joy = -Infinity;
  n.safe = Infinity;
  const { horde, cookies } = n;
  const hit = horde.hit.bind(horde);
  const bake = cookies.step.bind(cookies);
  let baking = false;
  let points = 0;
  cookies.step = (...args) => {
    baking = true;
    const calmed = bake(...args);
    baking = false;
    return calmed;
  };
  horde.hit = (...args) => {
    if (baking) return hit(...args);
    if (n.clock >= 90) points += args[1] ?? 1;
    return false;
  };
  const bot = skilled();
  while (n.general.slot < 0 && n.clock < 300) stepNight(n, ...bot(n), 1 / 60);
  return points / (n.clock - 90);
}

describe.each(PAIRS)("%s, round a walking player", (...pair) => {
  const sums = [0, 0]; // plain, evolved
  const nights = [0, 4].flatMap((played) =>
    [291, 567].flatMap((ring) =>
      [1, 2].flatMap((seed) => [false, true].map((evolved) => [played, ring, seed, evolved] as const)),
    ),
  ); // one night a test: two under one timeout could run past it on a busy machine
  test.each(nights)("night %i + 1 on ring %i, seed %i, evolved %s", (played, ring, seed, evolved) => {
    sums[Number(evolved)] += walking(pair, evolved, played, ring, seed);
  });
  test("aims at least 1.5x its tier-5 gift's grump points a second", () => {
    expect(sums[1] / sums[0]).toBeGreaterThanOrEqual(1.5);
  });
});
