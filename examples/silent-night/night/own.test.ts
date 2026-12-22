import { describe, expect, test } from "vitest";
import { AIM, AIM_FROM, CROUCH, DASH, FLY, HOP, RUN } from "./acts";
import { gapTo } from "./gaps";
import {
  APPLE,
  ROLLER,
  CHARGER,
  FIR,
  GRUMP,
  GINGER,
  Horde,
  ICER,
  JUMPER,
  NUTCRACKER,
  POP,
  SHOOTER,
  SNOWBALLER,
  SPEED,
  THROW,
} from "./horde";
import { MELT, SLICK_X } from "./icers";
import { COCOA, byBoss, night, stepNight, type Night } from "./night";
import { MORE, MOST, enlist } from "./own";
import { PLACES } from "./places";
import { random } from "./random";
import { CREST, TIDE } from "./waves";
import { CORK_SPEED } from "./poppers";
import { WINDUP } from "./throwers";
import { perks } from "../home/perks";
import { nth } from "../home/nights";

const STEP = 1 / 60;

/** Night `played` with one grump of `kind` `away` px right of a still Wichtel, nothing else about. */
function alone(kind: number, away: number, played = 0) {
  const n = night(1, 2000, perks(), played, played);
  n.horde.alive.fill(0);
  n.horde.count = 0;
  n.joy = -Infinity;
  n.spawnIn = n.marchIn = Infinity;
  n.cookies.wait = Infinity; // or he is calmed before he acts
  return { n, i: n.horde.spawnAt(n.wichtel.x + away, n.wichtel.y, kind) };
}

const run = (n: Night, s: number, my = 0) => {
  for (let t = STEP / 2; t < s; t += STEP) stepNight(n, 0, my, STEP);
};

describe("a jumper", () => {
  test("crouches, then hops at most 60 px at the Wichtel, as fast over its whole act as a Humbug walks", () => {
    const { n, i } = alone(JUMPER, 200);
    expect(n.horde.grump[i]).toBe(GRUMP);
    const x = n.horde.x[i];
    run(n, CROUCH - STEP);
    expect(n.horde.x[i]).toBe(x);
    run(n, FLY + 2 * STEP);
    expect(x - n.horde.x[i]).toBeGreaterThan(HOP - 3);
    expect(x - n.horde.x[i]).toBeLessThan(HOP + 1);
  });
  test("bumps no one in the air, and whoever stands where it lands", () => {
    const { n, i } = alone(JUMPER, HOP / 2);
    run(n, CROUCH + FLY / 2);
    n.wichtel.x = n.horde.x[i]; // right under it
    const landing = n.horde.x[i] + n.horde.vx[i] * (FLY / 2);
    stepNight(n, 0, 0, STEP);
    expect(n.cocoa).toBe(COCOA);
    n.wichtel.x = landing;
    run(n, FLY / 2 + 2 * STEP);
    expect(n.cocoa).toBe(COCOA - 1);
  });
  test("misses a Wichtel who walks off its landing spot", () => {
    const { n } = alone(JUMPER, HOP);
    run(n, CROUCH + FLY + 2 * STEP, 1);
    expect(n.cocoa).toBe(COCOA);
  });
});

describe("a sledge charger", () => {
  test("stops 110 px off, aims, and dashes on past where the Wichtel stood", () => {
    const { n, i } = alone(CHARGER, AIM_FROM + 20, 1);
    n.safe = 1e9;
    run(n, 20 / (SPEED * n.horde.pace) + 3 * STEP);
    const x = n.horde.x[i];
    run(n, AIM - 5 * STEP);
    expect(n.horde.x[i]).toBe(x); // aiming
    run(n, RUN + 5 * STEP);
    expect(x - n.horde.x[i]).toBeGreaterThan(DASH * RUN - 10);
    expect(n.horde.x[i]).toBeLessThan(n.wichtel.x);
  });
  test("costs a still Wichtel a mug, and none if he steps aside as it aims", () => {
    for (const [my, lost] of [
      [0, 1],
      [1, 0],
    ]) {
      const { n } = alone(CHARGER, AIM_FROM, 1);
      run(n, AIM + RUN, my);
      expect(COCOA - n.cocoa).toBe(lost);
    }
  });
  test("keeps its line through a crowd, which gives way", () => {
    const { n, i } = alone(CHARGER, AIM_FROM, 1);
    n.safe = 1e9;
    run(n, AIM + 2 * STEP);
    const y = n.horde.y[i];
    n.horde.spawnAt(n.horde.x[i] - 20, y + 2, NUTCRACKER);
    run(n, 0.5);
    expect(n.horde.y[i]).toBe(y);
  });
});

describe("a tin soldier", () => {
  test("stops 120 px off, and half a second later fires a cork straight at the Wichtel, which costs a mug", () => {
    const { n } = alone(SHOOTER, POP, nth("factory"));
    n.place = { ...n.place, belt: () => 0 };
    run(n, WINDUP - 2 * STEP);
    expect(n.poppers.corks.life.some((l) => l > 0)).toBe(false);
    run(n, 4 * STEP);
    const k = n.poppers.corks.life.findIndex((l) => l > 0);
    expect(n.poppers.corks.vx[k]).toBeCloseTo(-CORK_SPEED, 3);
    run(n, POP / CORK_SPEED);
    expect(n.cocoa).toBe(COCOA - 1);
    expect(byBoss(n)).toBe(false);
  });
  test("misses a Wichtel who walks on", () => {
    const { n } = alone(SHOOTER, POP, nth("factory"));
    n.place = { ...n.place, belt: () => 0 };
    run(n, WINDUP + 1.5, 1);
    expect(n.cocoa).toBe(COCOA);
  });
});

describe("an ice guard", () => {
  test("lobs ice that leaves a patch the Wichtel slides on until it melts", () => {
    const { n, i } = alone(ICER, THROW, nth("castle"));
    n.place = { ...n.place, ice: () => false };
    n.safe = 1e9;
    run(n, WINDUP + 1 + 3 * STEP);
    n.horde.alive[i] = 0; // no second throw
    const { x, y } = n.wichtel;
    expect(n.icers.slick(x, y)).toBe(true);
    expect(n.icers.slick(x + SLICK_X + 1, y)).toBe(false);
    stepNight(n, 0, 0, STEP);
    expect(n.wichtel.ice).toBe(true);
    run(n, MELT);
    expect(n.icers.slick(x, y)).toBe(false);
    expect(n.wichtel.ice).toBe(false);
  });
});

test("the bot sees a jumper's landing spot and a charger's line, not where they stand", () => {
  const hopper = alone(JUMPER, 100);
  run(hopper.n, 0.1);
  const { wichtel: w } = hopper.n;
  expect(gapTo(hopper.n, hopper.i, w.x + 100 - HOP, w.y, 0.95)).toBeLessThan(1);
  const sledge = alone(CHARGER, AIM_FROM, 1);
  run(sledge.n, 0.1);
  expect(gapTo(sledge.n, sledge.i, w.x - 40, w.y, 0.15)).toBeLessThan(1);
});

// Each night's own kind comes only there, from 1:00 on; the castle mixes them all.
test.each([
  ["woods", [JUMPER]],
  ["village", [CHARGER]],
  ["forest", [FIR]],
  ["lake", [SNOWBALLER]],
  ["market", [APPLE]],
  ["mountain", [ROLLER]],
  ["bakery", [GINGER]],
  ["factory", [SHOOTER]],
  ["castle", [JUMPER, CHARGER, SNOWBALLER, GINGER, SHOOTER, ICER]],
] as const)("the %s has its own enemies from 1:00 on", (place, own) => {
  const n = night(1, 291, perks(), nth(place), nth(place));
  n.safe = 1e9;
  n.joy = -Infinity;
  const seen = new Set<number>();
  while (n.clock < 240) {
    stepNight(n, 0, 0, STEP);
    for (let i = 0; i < n.horde.x.length; i++)
      if (
        n.horde.alive[i] &&
        [JUMPER, CHARGER, FIR, SNOWBALLER, APPLE, ROLLER, GINGER, SHOOTER, ICER].includes(n.horde.kind[i])
      )
        seen.add(n.horde.kind[i]);
    if (n.clock < 59) expect(seen.size).toBe(0);
  }
  expect(seen).toEqual(new Set(own));
});

test("a night's own grumps come more often later in the night, and most often on a spike's crest", () => {
  const share = (clock: number) => {
    const horde = new Horde();
    const rand = random(1);
    let own = 0;
    for (let k = 0; k < 2000; k++) {
      const i = horde.spawnAt(0, 0);
      enlist(horde, i, PLACES[0], clock, rand);
      if (horde.kind[i] === JUMPER) own++;
      horde.alive[i] = 0;
    }
    return own / 2000;
  };
  expect(share(30)).toBe(0); // the first minute has none
  const [early, late] = [share(2 * TIDE + 5), share(5 * TIDE + 5)];
  expect(early).toBeGreaterThan(0.1);
  expect(late).toBeGreaterThan(1.5 * early);
  const plain = share(6 * TIDE + 5);
  expect(late).toBeGreaterThan(1.3 * plain); // a tide of their own
  expect(share(6 * TIDE + CREST)).toBeGreaterThan(1.5 * plain);
});

test("those who hit from afar never grow more, however late", () => {
  const horde = new Horde();
  const rand = random(1);
  for (let k = 0; k < 150; k++) enlist(horde, horde.spawnAt(0, 0), PLACES[nth("factory")], 310, rand);
  expect(horde.about(SHOOTER)).toBe(MOST[SHOOTER]);
});

test("late in the night two more of a kind are about at most", () => {
  const about = (clock: number) => {
    const horde = new Horde();
    const rand = random(1);
    for (let k = 0; k < 150; k++) enlist(horde, horde.spawnAt(0, 0), PLACES[1], clock, rand);
    return horde.kind.filter((kind) => kind === CHARGER).length;
  };
  expect(about(70)).toBe(MOST[CHARGER]);
  expect(about(310)).toBe(MOST[CHARGER] + MORE);
});
