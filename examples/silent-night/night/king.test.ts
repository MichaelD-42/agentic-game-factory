import { expect, test } from "vitest";
import { DELIVERIES } from "./chimneys";
import { FAN } from "./choirmaster";
import { FIGHT, King, PACE, SHOUT } from "./king";
import { night, stepNight, type Night } from "./night";
import { NEAR } from "./general";
import { perks } from "../home/perks";
import { nth } from "../home/nights";

const STEP = 1 / 60;
const RING = 300;

/** Night 5 with its last delivery just landed: the King wakes on the next step. Nothing else about, nothing costs cocoa. */
function awake() {
  const n = night(1, RING, perks(), 5, nth("castle"));
  n.horde.alive.fill(0);
  n.horde.count = 0;
  n.joy = -Infinity;
  n.spawnIn = n.marchIn = Infinity;
  n.cookies.wait = Infinity;
  n.safe = 1e9;
  n.chimney.delivered = DELIVERIES;
  stepNight(n, 0, 0, STEP);
  return n;
}

/** Puts him `d` px right of the Wichtel. */
function place(n: Night, d: number) {
  n.horde.x[n.general.slot] = n.wichtel.x + d;
  n.horde.y[n.general.slot] = n.wichtel.y;
}

/** His grump points down to `share` of his bar. */
function bar(n: Night, share: number) {
  const i = n.general.slot;
  n.horde.grump[i] = Math.floor(n.horde.full[i] * share);
}

/** Steps him through one attack from his telegraph to his dizzy spell, the Wichtel kept in reach; what it sent. */
function attack(n: Night) {
  place(n, NEAR - 1);
  const seen: string[] = [];
  let balls = 0;
  let notes = 0;
  for (let t = 0; t < 6 && seen.at(-1) !== "open"; t += STEP) {
    stepNight(n, 0, 0, STEP);
    if (seen.at(-1) !== n.general.state) seen.push(n.general.state);
    balls = Math.max(balls, n.general.lobs.land.filter((l) => l > 0).length);
    notes = Math.max(notes, n.general.notes.life.filter((l) => l > 0).length);
  }
  return { seen: seen.join(" "), balls, notes };
}

test("night 6 ends on the Humbug King, who wakes after the last delivery and walks in at 25 px/s", () => {
  const n = awake();
  expect(n.general).toBeInstanceOf(King);
  expect(n.general.name).toBe("Humbug King");
  expect(n.general.state).toBe("march");
  place(n, NEAR + 100);
  const x = n.horde.x[n.general.slot];
  for (let t = 0; t < 1 - 1e-9; t += STEP) stepNight(n, 0, 0, STEP);
  expect(x - n.horde.x[n.general.slot]).toBeCloseTo(PACE, 0);
});

test("he is the biggest grump: his body is wider than every other boss's", () => {
  const n = awake();
  expect(n.horde.radius(n.general.slot)).toBeGreaterThan(14);
  const general = night(1, RING);
  general.chimney.delivered = DELIVERIES;
  stepNight(general, 0, 0, STEP);
  expect(general.horde.radius(general.general.slot)).toBe(14); // night 1's General keeps his
});

test("in phase 1 his attack is the General's charge alone", () => {
  const n = awake();
  expect(attack(n)).toEqual({ seen: "telegraph charge open", balls: 0, notes: 0 });
});

test("in phase 2, below two thirds of his bar, the charge comes with the Frost Grump's three big snowballs", () => {
  const n = awake();
  bar(n, 0.6);
  stepNight(n, 0, 0, STEP); // he shouts first
  for (let t = 0; t < SHOUT + 0.1; t += STEP) stepNight(n, 0, 0, STEP);
  expect(attack(n)).toEqual({ seen: "telegraph charge open", balls: 3, notes: 0 });
});

test("in phase 3, below a third, it comes with the snowballs and the Choirmaster's fan of five notes", () => {
  const n = awake();
  bar(n, 0.3);
  stepNight(n, 0, 0, STEP);
  for (let t = 0; t < SHOUT + 0.1; t += STEP) stepNight(n, 0, 0, STEP);
  expect(attack(n)).toEqual({ seen: "telegraph charge open", balls: 3, notes: FAN });
});

test("between phases he stops about 2 s and shouts, with no attack, then marches on", () => {
  const n = awake();
  place(n, NEAR - 1); // in reach: only the shout keeps him from telegraphing
  bar(n, 0.6);
  stepNight(n, 0, 0, STEP);
  expect(n.general.state).toBe("shout");
  const x = n.horde.x[n.general.slot];
  for (let t = STEP; t < SHOUT - 0.1; t += STEP) stepNight(n, 0, 0, STEP);
  expect(n.general.state).toBe("shout");
  expect(n.horde.x[n.general.slot]).toBe(x);
  for (let t = 0; t < 0.2; t += STEP) stepNight(n, 0, 0, STEP);
  expect(["march", "telegraph"]).toContain(n.general.state);
});

test("a hit that skips phase 2 brings one shout", () => {
  const n = awake();
  bar(n, 0.2); // straight from phase 1 to 3
  let shouts = 0;
  for (let t = 0; t < 2 * SHOUT; t += STEP) {
    const was = n.general.state;
    stepNight(n, 0, 0, STEP);
    if (n.general.state === "shout" && was !== "shout") shouts++;
  }
  expect(shouts).toBe(1);
});

test("a third of his bar lost mid-attack waits: telegraph, charge and the full dizzy spell play out, then he shouts with nothing in the air", () => {
  const n = awake();
  place(n, NEAR - 1);
  bar(n, 0.7); // phase 1, just above two thirds
  const seen: string[] = [];
  let open = 0;
  let flying = -1; // snowballs and notes in the air as the shout starts
  for (let t = 0; t < 8 && !seen.includes("march"); t += STEP) {
    stepNight(n, 0, 0, STEP);
    const g = n.general;
    if (g.state === "telegraph" && !seen.includes("telegraph")) bar(n, 0.6); // the hit lands as he telegraphs
    if (g.state === "open") open += STEP;
    if (g.state === "shout" && !seen.includes("shout"))
      flying = g.lobs.land.filter((l) => l > 0).length + g.notes.life.filter((l) => l > 0).length;
    if (seen.at(-1) !== g.state) seen.push(g.state);
  }
  expect(seen).toEqual(["telegraph", "charge", "open", "shout", "march"]);
  expect(open).toBeCloseTo(2, 1);
  expect(flying).toBe(0);
});

test("a hit past a third while he stands dizzy leaves his dizzy spell its full 2 s", () => {
  const n = awake();
  place(n, NEAR - 1);
  let open = 0;
  for (let t = 0; t < 8 && n.general.state !== "shout"; t += STEP) {
    stepNight(n, 0, 0, STEP);
    if (n.general.state !== "open") continue;
    if (open === 0) bar(n, 0.6);
    open += STEP;
  }
  expect(open).toBeCloseTo(2, 1);
});

test("however hard he is hit, his bar empties evenly over 45 s at the fastest, and then he smiles", () => {
  const n = awake();
  const i = n.general.slot;
  const woke = n.clock;
  let half = 0; // s until half his bar was gone
  while (!n.won && n.clock - woke < 60) {
    n.horde.hit(i, 1000);
    stepNight(n, 0, 0, STEP);
    if (n.horde.grump[i] <= n.horde.full[i] / 2) half ||= n.clock - woke;
  }
  expect(FIGHT).toBe(45);
  expect(half).toBeCloseTo(22.5, 0);
  expect(n.clock - woke).toBeGreaterThanOrEqual(45 - STEP);
  expect(n.clock - woke).toBeLessThan(46);
});
