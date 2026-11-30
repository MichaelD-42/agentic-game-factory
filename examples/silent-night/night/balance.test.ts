// The balance sim: whole nights played headless at 60 Hz by scripted bots, seeded so every run replays.
import { describe, expect, test } from "vitest";
import { MAX } from "./horde";
import { night, pick, stepNight, type Night } from "./night";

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

/** Plays one night to END or sleep, taking the first card at each level-up; returns the clock it stopped at. */
function play(seed: number, ring: number, bot: Bot) {
  const n = night(seed, ring);
  while (n.clock < END && !n.asleep) {
    if (n.offer.length > 0) pick(n, 0);
    const [mx, my] = bot(n);
    stepNight(n, mx, my, STEP);
  }
  return n.asleep ? n.clock : END;
}

describe.each(RINGS)("on ring %i", (ring) => {
  test.each(SEEDS)("standing still, seed %i, falls asleep before 3:00", (seed) => {
    expect(play(seed, ring, still)).toBeLessThan(180);
  });
  test.each(SEEDS)("dodging, seed %i, is awake at 5:00", (seed) => {
    expect(play(seed, ring, dodge)).toBe(END);
  });
});
