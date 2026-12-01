// The balance sim: whole nights played headless at 60 Hz by scripted bots, seeded so every run replays.
import { describe, expect, test } from "vitest";
import { MAX } from "./horde";
import { REACH as CHIMNEY } from "./chimneys";
import { COCOA, night, pick, stepNight, type Night } from "./night";

const STEP = 1 / 60;
const END = 300; // s: the night a dodging player must reach
const SEEDS = [1, 2, 3, 4, 5];
const RINGS = [291, 567]; // the 480x270 view and the widest, 960x540
const REACH = 90; // px within which the dodging bot heeds a grump

type Bot = (n: Night) => [number, number];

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

/** Walks straight to a lit chimney's sleigh, then to the chimney and stands in it, as a player making deliveries; dodges while none is lit. */
const deliver: Bot = (n) => {
  const { wichtel: w, chimney: c } = n;
  if (!c.lit) return dodge(n);
  const dx = c.goalX - w.x;
  const dy = c.goalY - w.y;
  const d = Math.hypot(dx, dy);
  return d < CHIMNEY / 4 ? [0, 0] : [dx / d, dy / d];
};

/** Plays one night to END, sleep, a win or `stop`, taking the first card at each level-up; returns the night where it stopped. */
function play(seed: number, ring: number, bot: Bot, stop: (n: Night) => boolean = () => false) {
  const n = night(seed, ring);
  while (n.clock < END && !n.asleep && !n.won && !stop(n)) {
    // a won night stops its clock
    if (n.offer.length > 0) pick(n, 0);
    const [mx, my] = bot(n);
    stepNight(n, mx, my, STEP);
  }
  return n;
}

describe.each(RINGS)("on ring %i", (ring) => {
  test.each(SEEDS)("standing still, seed %i, falls asleep before 3:00", (seed) => {
    expect(play(seed, ring, still).clock).toBeLessThan(180);
  });
  test.each(SEEDS)("dodging, seed %i, is awake at 5:00", (seed) => {
    expect(play(seed, ring, dodge).asleep).toBe(false);
  });
});

// Pooled over both rings and ten seeds: on 30 seeds 58 of 60 nights cost cocoa with sleighs (41 without,
// when seeds 1 to 5 of the wide ring cost on only one), so five seeds per ring would measure luck.
describe("delivering", () => {
  const cocoa: number[] = [];
  test.each(RINGS.flatMap((ring) => Array.from({ length: 10 }, (_, i) => [ring, i + 1])))(
    "on ring %i, seed %i, plays the night",
    (ring, seed) => {
      cocoa.push(play(seed, ring, deliver, (n) => n.cocoa < COCOA).cocoa); // the first lost mug settles it
    },
  );
  test("costs cocoa on most nights", () => {
    expect(cocoa).toHaveLength(20); // the nights above ran: a filtered run fails here, not on balance
    expect(cocoa.filter((c) => c < COCOA).length).toBeGreaterThan(10);
  });
});
