import { describe, expect, test } from "vitest";
import { night, pick, stepNight, type Night } from "./night";
import { EVOLUTIONS, GIFTS, TOP, levelUp, type Evolution, type Tiers } from "./gifts";
import { random } from "./random";
import { WORKSHOP, perks } from "../home/perks";
import { auraReach } from "./glitter";
import { calmBy } from "./cookies";
import { EVERY, FASTEST, HALT } from "./reindeer";

const STEP = 1 / 60;
const FAR = 2000; // the ring: the night's first Humbugs stay out of the way

/** A night with every Workshop skill bought, nothing at work but what a test turns on. */
function bought() {
  const n = night(1, FAR, { ...perks(), baubles: 1, star: 1, reindeer: 1, scarf: 1, lantern: 1, sock: 1 });
  n.safe = 999;
  n.spawnIn = 999;
  n.joy = -Infinity;
  return n;
}

function run(n: Night, seconds: number, mx = 0, my = 0, each = () => {}) {
  for (let t = 0; t < seconds; t += STEP) {
    n.cookies.wait = 999; // only the gift under test works
    each();
    stepNight(n, mx, my, STEP);
  }
}

test("baubles: every 2 s he drops one behind him, and it lies there until a grump comes near", () => {
  const n = bought();
  n.tiers.baubles = 1;
  run(n, 4.4, 1, 0); // walking right
  const lying = [...n.baubles.alive.keys()].filter((b) => n.baubles.alive[b]);
  expect(lying).toHaveLength(2); // at 0.5 s and 2.5 s
  for (const b of lying) expect(n.baubles.x[b]).toBeLessThan(n.wichtel.x - 100); // left behind as he walks on
});

test("baubles: a grump that comes near pops a bauble, which calms the grumps around it and is gone", () => {
  const n = bought();
  n.tiers.baubles = 1;
  run(n, 0.6);
  const b = n.baubles.alive.indexOf(1);
  expect(b).toBeGreaterThanOrEqual(0);
  const [bx, by] = [n.baubles.x[b], n.baubles.y[b]];
  n.wichtel.x += 200; // he walks off; the bauble stays
  const near = n.horde.spawnAt(bx + 30, by);
  const beside = n.horde.spawnAt(bx + 20, by + 14);
  const far = n.horde.spawnAt(bx + 30, by + 80);
  n.horde.grump.fill(40, near, far + 1);
  run(n, 0.1);
  expect(n.baubles.alive[b]).toBe(1); // 30 px off: not yet
  n.horde.x[near] = bx + 6; // it waddles up
  run(n, STEP);
  expect(n.baubles.alive[b]).toBe(0);
  expect(n.baubles.since).toBeLessThan(0.1);
  expect(n.horde.grump[near]).toBeLessThan(40);
  expect(n.horde.grump[beside]).toBeLessThan(40);
  expect(n.horde.grump[far]).toBe(40);
});

test("Christmas star: its beam sweeps round him and calms what it crosses, ahead of it first", () => {
  const n = bought();
  n.tiers.star = 1;
  const { x, y } = n.wichtel;
  const spots: [number, number][] = [
    [60, 0],
    [0, 60],
    [-60, 0],
    [0, -60],
  ];
  const slots = spots.map(([dx, dy]) => n.horde.spawnAt(x + dx, y + dy));
  n.horde.grump.fill(999, slots[0], slots[3] + 1);
  const firstHit: number[] = [Infinity, Infinity, Infinity, Infinity];
  run(n, 12, 0, 0, () =>
    slots.forEach((i, k) => {
      [n.horde.x[i], n.horde.y[i]] = [x + spots[k][0], y + spots[k][1]];
      if (n.horde.grump[i] < 999) firstHit[k] = Math.min(firstHit[k], n.clock);
    }),
  );
  for (const t of firstHit) expect(t).toBeLessThan(12); // a whole turn reaches every side
  const order = [...firstHit.keys()].sort((a, b) => firstHit[a] - firstHit[b]);
  expect([0, 1, 2, 3].map((k) => order[(order.indexOf(0) + k) % 4])).toEqual([0, 1, 2, 3]); // in turn, never at once
});

test("reindeer: every 6 s one gallops to his side, stops, and charges to where most grumps stand, calming every one in its path", () => {
  const n = night(1, 291, { ...perks(), reindeer: 1 });
  n.horde.alive.fill(0);
  n.safe = 999;
  n.spawnIn = 999;
  n.joy = -Infinity;
  n.tiers.reindeer = 1;
  const { x, y } = n.wichtel;
  const spots: [number, number][] = [
    [70, 70],
    [110, 110],
    [150, 150], // three in a row, off to the lower right
    [-40, 0], // the nearest, alone on the other side
  ];
  const slots = spots.map(([dx, dy]) => n.horde.spawnAt(x + dx, y + dy));
  n.horde.grump.fill(999);
  const runs: number[] = [];
  let closest = Infinity;
  let stood = 0;
  run(n, 13, 0, 0, () => {
    slots.forEach((i, k) => ([n.horde.x[i], n.horde.y[i]] = [x + spots[k][0], y + spots[k][1]]));
    const { reindeer: r } = n;
    if (r.runs > runs.length) runs.push(n.clock);
    if (r.out >= 0) closest = Math.min(closest, Math.hypot(r.x - x, r.y - y));
    if (r.halt > 0) stood += STEP;
    if (r.out >= 0 && !r.charging) expect(n.horde.grump[slots[0]]).toBe(999 - 16 * (runs.length - 1)); // its way in calms none
  });
  expect(runs.length).toBe(3); // at 0.5, 6.5 and 12.5 s
  expect(runs[1] - runs[0]).toBeCloseTo(6, 1);
  expect(closest).toBeLessThan(33); // stopped beside him
  expect(stood / 2).toBeCloseTo(HALT, 1);
  expect(slots.map((i) => 999 - n.horde.grump[i])).toEqual([32, 32, 32, 0]);
});

test("reindeer: each tier gallops more often, every 6 s at tier 1 down to the tuned wait at tier 5", () => {
  const gallops = (tier: number) => {
    const n = night(1, 291, { ...perks(), reindeer: 1 });
    n.horde.alive.fill(0);
    n.safe = 999;
    n.spawnIn = 999;
    n.joy = -Infinity;
    n.tiers.reindeer = tier;
    run(n, 60);
    return n.reindeer.runs;
  };
  expect(EVERY).toBe(6);
  expect(FASTEST).toBeGreaterThanOrEqual(2.5);
  expect(FASTEST).toBeLessThanOrEqual(4);
  expect(gallops(1)).toBe(10); // at 0.5, 6.5, ... 54.5 s
  expect(gallops(5)).toBe(22); // at 0.5, 3.3, ... 59.3 s
});

test("Warm scarf: each tier walks him 8 % faster", () => {
  const walked = (tier: number) => {
    const n = bought();
    n.tiers.scarf = tier;
    const x = n.wichtel.x;
    run(n, 1, 1, 0);
    return n.wichtel.x - x;
  };
  expect(walked(1) / walked(0)).toBeCloseTo(1.08, 2);
  expect(walked(3) / walked(0)).toBeCloseTo(1.24, 2);
});

test("Lantern: each tier makes every gift reach 10 % farther", () => {
  const n = bought();
  n.tiers.aura = 1;
  const { x, y } = n.wichtel;
  const edge = auraReach(1) + 6 + 1; // just beyond the aura's reach, edge to edge
  const i = n.horde.spawnAt(x + edge, y);
  n.horde.grump[i] = 999;
  const hold = () => ([n.horde.x[i], n.horde.y[i]] = [x + edge, y]);
  run(n, 2, 0, 0, hold);
  expect(n.horde.grump[i]).toBe(999);
  n.offer.push("lantern");
  pick(n, 0);
  run(n, 2, 0, 0, hold);
  expect(n.horde.grump[i]).toBeLessThan(999);
  expect(n.wichtel.far).toBeCloseTo(1.1, 5);
});

test("Lucky sock: each tier gives a calmed grump a 10 % chance of a second crumb", () => {
  const crumbs = (tier: number) => {
    const n = bought();
    n.tiers.sock = tier;
    run(n, STEP);
    let dropped = 0;
    for (let k = 0; k < 400; k++) {
      const i = n.horde.spawnAt(n.wichtel.x + 500, n.wichtel.y);
      const before = n.dropped.lying;
      n.horde.grump[i] = 1;
      calmBy(n.horde, n.dropped, i, 1);
      dropped += n.dropped.lying - before;
      n.horde.alive[i] = 0;
      n.dropped.alive.fill(0);
    }
    return dropped / 400;
  };
  expect(crumbs(0)).toBe(1);
  expect(crumbs(3)).toBeGreaterThan(1.22);
  expect(crumbs(3)).toBeLessThan(1.38);
});

test("a Workshop skill is never offered until it is bought in the hut, and is in the pool once bought", () => {
  for (const u of WORKSHOP) {
    expect(night(1, FAR, perks(), 4).pool).not.toContain(u);
    expect(night(1, FAR, { ...perks(), [u]: 1 }).pool).toContain(u);
  }
  const n = night(7, FAR, { ...perks(), cards: 1 }, 4); // every elf freed and a fourth card: the widest offer
  const choose = random(11);
  for (let level = 0; level < 60; level++) {
    levelUp(n);
    for (const u of WORKSHOP) expect(n.offer).not.toContain(u);
    pick(n, Math.floor(choose() * n.offer.length));
  }
});

/** Grump points a second gift `g` at `tier`, with any `more` tiers, takes over `seconds`, alone, off a still crowd that never calms: 8 grumps
 * on each of rings 20, 50, 80 and 110 px round a Wichtel who stands, on the 480x270 view's ring: every gift reaches some of it. */
function pointsPerSecond(g: (typeof GIFTS)[number], tier = 1, seconds = 30, more: Partial<Tiers> = {}) {
  const n = night(1, 291, { ...perks(), baubles: 1, star: 1, reindeer: 1, scarf: 1, lantern: 1, sock: 1 }, 4);
  n.horde.alive.fill(0); // the night's first Humbugs: out of the crowd
  n.horde.pace = 1; // whatever the night's: the crowd stands on a grid a step can carry over a gift's edge
  n.tiers[g] = tier;
  Object.assign(n.tiers, more);
  n.safe = Infinity;
  n.spawnIn = n.marchIn = Infinity;
  n.joy = -Infinity;
  const { x, y } = n.wichtel;
  const at: [number, number][] = [];
  for (const r of [20, 50, 80, 110])
    for (let k = 0; k < 8; k++)
      at.push([x + r * Math.cos((k * Math.PI) / 4), y + r * Math.sin((k * Math.PI) / 4)]);
  const crowd = at.map(([cx, cy]) => n.horde.spawnAt(cx, cy));
  const FULL = 60_000;
  let points = 0;
  for (let t = 0; t < 2 + seconds; t += STEP) {
    crowd.forEach((i, k) => {
      if (t >= 2) points += FULL - n.horde.grump[i]; // after a warm-up, so the first throw's wait counts once
      [n.horde.x[i], n.horde.y[i]] = at[k];
      n.horde.grump[i] = FULL;
    });
    n.cookies.wait = Infinity;
    stepNight(n, 0, 0, STEP);
  }
  return points / seconds;
}

test("each new gift's tier 1 calms within 25 % of the other gifts' median grump points a second on a still crowd", () => {
  const old = (["aura", "cane", "hug", "bells", "icicle", "toy"] as const)
    .map((g) => pointsPerSecond(g))
    .sort((a, b) => a - b);
  const median = (old[2] + old[3]) / 2;
  for (const g of ["baubles", "star", "reindeer"] as const) {
    const pps = pointsPerSecond(g);
    expect(pps, g).toBeGreaterThanOrEqual(median * 0.75);
    expect(pps, g).toBeLessThanOrEqual(median * 1.25);
  }
});

// One evolution a test: all nine under one timeout ran past it on a busy machine.
describe.each([1, TOP])("with its partner at %i both times", (partner) => {
  test.each(Object.keys(EVOLUTIONS) as Evolution[])(
    "%s calms 1.5x to 2.5x its tier-5 gift's grump points a second on a still crowd",
    (e) => {
      const [g, half] = EVOLUTIONS[e];
      const plain = pointsPerSecond(g, TOP, 120, { [half]: partner });
      const ratio = pointsPerSecond(g, TOP, 120, { [half]: partner, [e]: 1 }) / plain;
      expect(ratio).toBeGreaterThanOrEqual(1.5);
      expect(ratio).toBeLessThanOrEqual(2.5);
    },
  );
});

test("each Reindeer tier calms at least 10 % more grump points a second than the tier before, over 120 s on the still crowd", () => {
  const reindeer = [1, 2, 3, 4, 5].map((tier) => pointsPerSecond("reindeer", tier, 120));
  for (let k = 1; k < 5; k++)
    expect(reindeer[k], `tier ${k + 1}`).toBeGreaterThanOrEqual(reindeer[k - 1] * 1.1);
});
