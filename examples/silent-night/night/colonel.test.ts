import { expect, test } from "vitest";
import { DELIVERIES } from "./chimneys";
import { Colonel, CORK_SPEED, NEAR, PACE } from "./colonel";
import { MAX, NUTCRACKER } from "./horde";
import { COCOA, night, stepNight, type Night } from "./night";
import { perks } from "../home/perks";
import { nth } from "../home/nights";

const STEP = 1 / 60;
const RING = 300;

/** Night 5 with its last delivery just landed: the Colonel wakes on the next step. Nothing else about. */
function awake() {
  const n = night(1, RING, perks(), 4, nth("factory"));
  n.horde.alive.fill(0);
  n.horde.count = 0;
  n.joy = -Infinity;
  n.spawnIn = n.marchIn = Infinity;
  n.cookies.wait = Infinity;
  n.chimney.delivered = DELIVERIES;
  n.wichtel.x = n.wichtel.prevX = 250; // on the bare floor, so no belt carries anyone
  n.wichtel.y = n.wichtel.prevY = 140;
  stepNight(n, 0, 0, STEP);
  return n;
}

/** Puts him `d` px right of the Wichtel. */
function place(n: Night, d: number) {
  n.horde.x[n.general.slot] = n.wichtel.x + d;
  n.horde.y[n.general.slot] = n.wichtel.y;
}

const flying = (n: Night) => [...n.general.notes.life.keys()].filter((k) => n.general.notes.life[k] > 0);
const squad = (n: Night) =>
  [...Array(MAX).keys()].filter(
    (i) => n.horde.grumpy(i) && n.horde.kind[i] === NUTCRACKER && n.horde.wind[i] >= 0,
  );

test("night 5 ends on the Clockwork Colonel, who wakes after the last delivery", () => {
  const n = awake();
  expect(n.general).toBeInstanceOf(Colonel);
  expect(n.general.name).toBe("Clockwork Colonel");
  expect(n.general.state).toBe("march");
});

test("he marches straight at the Wichtel at 20 px/s", () => {
  const n = awake();
  place(n, NEAR + 100);
  const x = n.horde.x[n.general.slot];
  for (let t = 0; t < 1 - 1e-9; t += STEP) stepNight(n, 0, 0, STEP);
  expect(x - n.horde.x[n.general.slot]).toBeCloseTo(PACE, 0);
  expect(n.horde.y[n.general.slot]).toBeCloseTo(n.wichtel.y, 3);
});

test("he telegraphs, fires a cork at the Wichtel and sends a wind-up squad marching out, stands open while his key turns, and does it again", () => {
  const n = awake();
  place(n, NEAR - 1);
  n.safe = 1e9;
  const g = n.general;
  const seen: string[] = [g.state];
  let cork: [number, number] = [0, 0];
  let marched = 0;
  for (let t = 0; t < 12; t += STEP) {
    stepNight(n, 0, 0, STEP);
    if (seen.at(-1) === g.state) continue;
    seen.push(g.state);
    if (g.state !== "charge" || seen.length !== 3) continue;
    const [k] = flying(n);
    cork = [g.notes.vx[k], g.notes.vy[k]];
    marched = squad(n).length;
    for (const i of squad(n)) expect(n.horde.vx[i]).toBeLessThan(0); // out from him, towards the Wichtel
  }
  expect(seen.slice(0, 6)).toEqual(["march", "telegraph", "charge", "open", "march", "telegraph"]);
  expect(cork[0]).toBeCloseTo(-CORK_SPEED, 0); // straight at the Wichtel, left of him
  expect(cork[1]).toBeCloseTo(0, 3);
  expect(marched).toBe(3);
});

test("a cork costs one mug; touching him never does", () => {
  const n = awake();
  place(n, 4);
  for (let t = 0; t < 0.5; t += STEP) stepNight(n, 0, 0, STEP);
  expect(n.cocoa).toBe(COCOA);
  const shot = awake();
  place(shot, NEAR - 1);
  shot.general.bumps = () => false;
  for (let t = 0; t < 3 && shot.cocoa === COCOA; t += STEP) stepNight(shot, 0, 0, STEP);
  expect(shot.cocoa).toBe(COCOA - 1);
  expect(shot.bumper).toBe(shot.general.slot);
});

test("every cork brings a new squad, while the last one still marches", () => {
  const n = awake();
  place(n, NEAR - 1);
  n.safe = 1e9;
  let attacks = 0;
  for (let t = 0; t < 12; t += STEP) {
    const was = n.general.state;
    stepNight(n, 0, 0, STEP);
    if (n.general.state === "charge" && was !== "charge") attacks++;
    n.wichtel.x = n.wichtel.prevX = n.horde.x[n.general.slot] - (NEAR - 1); // he keeps the Colonel in reach
    n.wichtel.y = n.wichtel.prevY = n.horde.y[n.general.slot];
  }
  expect(attacks).toBeGreaterThanOrEqual(2);
  expect(squad(n).length).toBe(3 * attacks);
});
