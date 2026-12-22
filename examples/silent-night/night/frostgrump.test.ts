import { expect, test } from "vitest";
import { DELIVERIES } from "./chimneys";
import { FrostGrump, NEAR, SLIDE_BY } from "./frostgrump";
import { COCOA, night, stepNight, type Night } from "./night";
import { perks } from "../home/perks";
import { nth } from "../home/nights";

const STEP = 1 / 60;
const RING = 300;

/** Night 3 with its last delivery just landed: the Frost Grump wakes on the next step. No Humbugs about. */
function awake() {
  const n = night(1, RING, perks(), 2, nth("lake"));
  n.horde.alive.fill(0);
  n.horde.count = 0;
  n.joy = -Infinity;
  n.spawnIn = n.marchIn = Infinity;
  n.cookies.wait = Infinity;
  n.chimney.delivered = DELIVERIES;
  stepNight(n, 0, 0, STEP);
  return n;
}

/** Puts him `d` px right of the Wichtel. */
function place(n: Night, d: number) {
  n.horde.x[n.general.slot] = n.wichtel.x + d;
  n.horde.y[n.general.slot] = n.wichtel.y;
}

const waiting = (n: Night) => [...n.general.lobs.land.keys()].filter((k) => n.general.lobs.land[k] > 0);

test("night 3 ends on the Frost Grump, who wakes after the last delivery", () => {
  const n = awake();
  expect(n.general).toBeInstanceOf(FrostGrump);
  expect(n.general.name).toBe("Frost Grump");
  expect(n.general.state).toBe("march");
});

test("he skirts round the Wichtel as he comes in, never straight at him", () => {
  const n = awake();
  place(n, NEAR + 100);
  const { horde, general: g, wichtel: w } = n;
  const [x, y] = [horde.x[g.slot], horde.y[g.slot]];
  stepNight(n, 0, 0, STEP);
  const along = Math.abs(horde.y[g.slot] - y); // round him
  const towards = x - horde.x[g.slot];
  expect(towards).toBeGreaterThan(0);
  expect(along).toBeGreaterThan(towards / 2);
  expect(Math.hypot(horde.x[g.slot] - w.x, horde.y[g.slot] - w.y)).toBeLessThan(NEAR + 100);
});

test("he telegraphs with three landing shadows at the Wichtel, lobs, slides 120 px straight, stands open, and does it again", () => {
  const n = awake();
  const { horde, general: g, wichtel: w } = n;
  place(n, NEAR - 1);
  n.safe = 1e9;
  const seen: string[] = [];
  const shadows: number[] = []; // px from the Wichtel to each landing shadow as the first telegraph starts
  const slide: [number, number][] = []; // where he stood as the first charge started and as it ended
  for (let t = 0; t < 14; t += STEP) {
    if (seen.at(-1) !== g.state) {
      seen.push(g.state);
      if (seen.length === 2)
        shadows.push(...waiting(n).map((k) => Math.hypot(g.lobs.toX[k] - w.x, g.lobs.toY[k] - w.y)));
      if (seen.length === 3 || seen.length === 4) slide.push([horde.x[g.slot], horde.y[g.slot]]);
    }
    stepNight(n, 0, 0, STEP);
  }
  expect(seen.slice(0, 6)).toEqual(["march", "telegraph", "charge", "open", "march", "telegraph"]);
  expect(shadows).toHaveLength(3);
  expect(Math.min(...shadows)).toBeLessThan(1);
  expect(Math.hypot(slide[1][0] - slide[0][0], slide[1][1] - slide[0][1])).toBeCloseTo(SLIDE_BY, -1);
});

test("a big snowball or his slide costs one mug; touching him while he skirts costs none", () => {
  const n = awake();
  place(n, 4);
  stepNight(n, 0, 0, STEP);
  expect(n.cocoa).toBe(COCOA);
  const lobbed = awake();
  place(lobbed, NEAR - 1);
  lobbed.general.bumps = () => false; // only the snowballs here
  for (let t = 0; t < 3 && lobbed.cocoa === COCOA; t += STEP) stepNight(lobbed, 0, 0, STEP);
  expect(lobbed.cocoa).toBe(COCOA - 1);
  expect(lobbed.general.state).toBe("charge");
  const slid = awake();
  place(slid, NEAR - 1);
  slid.general.strike = () => false; // only the slide here
  for (let t = 0; t < 3 && slid.cocoa === COCOA; t += STEP) stepNight(slid, 0, 0, STEP);
  expect(slid.cocoa).toBe(COCOA - 1);
  expect(slid.bumper).toBe(slid.general.slot);
});
