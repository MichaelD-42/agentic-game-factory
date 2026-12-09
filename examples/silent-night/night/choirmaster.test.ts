import { expect, test } from "vitest";
import { DELIVERIES } from "./chimneys";
import { CAROLER } from "./horde";
import { choir } from "./carolers";
import { Choirmaster, FAN, NEAR, NOTE_SPEED, PACE } from "./choirmaster";
import { General } from "./general";
import { COCOA, night, stepNight, type Night } from "./night";

const STEP = 1 / 60;
const RING = 300;

/** Night 2 with its last delivery just landed: the Choirmaster wakes on the next step. No Humbugs about. */
function awake() {
  const n = night(1, RING, undefined, 1, 1);
  n.horde.alive.fill(0);
  n.horde.count = 0;
  n.joy = -Infinity;
  n.spawnIn = Infinity;
  n.marchIn = Infinity;
  n.chimney.delivered = DELIVERIES;
  stepNight(n, 0, 0, STEP);
  return n;
}

const choirmaster = (n: Night) => n.general as Choirmaster;
const singing = (n: Night) =>
  [...n.horde.kind.keys()].filter((i) => n.horde.grumpy(i) && n.horde.kind[i] === CAROLER).length;
const carolers = (n: Night) =>
  [...n.horde.kind.keys()].filter((i) => n.horde.alive[i] && n.horde.kind[i] === CAROLER);

test("night 1 ends on the General and night 2 on the Choirmaster, who wakes after the last delivery", () => {
  expect(night(1, RING).general).not.toBeInstanceOf(Choirmaster);
  expect(night(1, RING).general).toBeInstanceOf(General);
  const n = awake();
  expect(n.general).toBeInstanceOf(Choirmaster);
  expect(n.general.state).toBe("march");
  expect(n.general.name).toBe("Choirmaster");
});

test("he walks in at 25 px/s, telegraphs at 90 px, attacks, stands open, and does it again", () => {
  const n = awake();
  const { general: g, horde, wichtel: w } = n;
  horde.x[g.slot] = w.x + NEAR + 30;
  horde.y[g.slot] = w.y;
  const x = horde.x[g.slot];
  stepNight(n, 0, 0, STEP);
  expect((x - horde.x[g.slot]) / STEP).toBeCloseTo(PACE, 2); // Float32 positions
  n.safe = 1e9; // his notes would hit the still Wichtel
  const seen: string[] = [];
  for (let t = 0; t < 12; t += STEP) {
    if (seen.at(-1) !== g.state) seen.push(g.state);
    stepNight(n, 0, 0, STEP);
  }
  expect(seen.slice(0, 6)).toEqual(["march", "telegraph", "charge", "open", "march", "telegraph"]);
});

test("his attack is a fan of five notes at 120 px/s towards the Wichtel, and three carolers join him", () => {
  const n = awake();
  const g = choirmaster(n);
  const { horde, wichtel: w } = n;
  horde.x[g.slot] = w.x + NEAR - 1;
  horde.y[g.slot] = w.y;
  n.safe = 1e9;
  while (g.state !== "charge") stepNight(n, 0, 0, STEP);
  const flying = [...g.notes.life.keys()].filter((k) => g.notes.life[k] > 0);
  expect(flying).toHaveLength(FAN);
  for (const k of flying) {
    expect(Math.hypot(g.notes.vx[k], g.notes.vy[k])).toBeCloseTo(NOTE_SPEED, 3);
    expect(g.notes.vx[k]).toBeLessThan(0); // towards him, to the left
  }
  expect(carolers(n)).toHaveLength(3);
});

test("a note that reaches him costs one mug; touching the Choirmaster himself never does", () => {
  const n = awake();
  const g = choirmaster(n);
  const { horde, wichtel: w } = n;
  horde.x[g.slot] = w.x + 4; // on top of him, marching
  horde.y[g.slot] = w.y;
  stepNight(n, 0, 0, STEP);
  expect(n.cocoa).toBe(COCOA);
  horde.x[g.slot] = w.x + NEAR - 1;
  for (let t = 0; t < 3 && n.cocoa === COCOA; t += STEP) stepNight(n, 0, 0, STEP);
  expect(g.state).not.toBe("march"); // the attack's notes, not a later touch
  expect(n.cocoa).toBe(COCOA - 1);
  expect(n.bumper).toBe(g.slot);
});

test("the General's body threatens from his telegraph through his charge; the Choirmaster's never does", () => {
  const general = new General();
  const choir = new Choirmaster();
  for (const state of ["march", "telegraph", "charge", "open"] as const) {
    general.state = choir.state = state;
    expect(general.threatens()).toBe(state === "telegraph" || state === "charge");
    expect(choir.threatens()).toBe(false);
  }
});

test("three carolers join him, one group at a time, so a march group still steps in beside them", () => {
  const n = awake();
  const g = choirmaster(n);
  const { horde, wichtel: w } = n;
  horde.x[g.slot] = w.x + NEAR - 1;
  horde.y[g.slot] = w.y;
  n.safe = 1e9;
  n.cookies.wait = Infinity; // his carolers stay grumpy
  let most = 0;
  for (let t = 0; t < 30; t += STEP) {
    stepNight(n, 0, 0, STEP);
    most = Math.max(most, singing(n));
  }
  expect(most).toBe(3);
  const before = singing(n);
  choir(horde, w, RING, n.rand);
  expect(singing(n)).toBe(before + 3);
});
