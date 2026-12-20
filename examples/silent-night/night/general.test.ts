import { expect, test } from "vitest";
import { DELIVERIES } from "./chimneys";
import { CHARGE, DASH, FIGHT, FLAT, NEAR, OPEN, TELEGRAPH } from "./general";
import { COCOA, night, stepNight, type Night } from "./night";

const STEP = 1 / 60;
const RING = 300;

/** A night whose last delivery just landed: the General wakes on the next step. Bumps from Humbugs stay out. */
function awake() {
  const n = night(1, RING);
  n.horde.alive.fill(0);
  n.horde.count = 0;
  n.joy = -Infinity;
  n.spawnIn = Infinity;
  n.chimney.delivered = DELIVERIES;
  stepNight(n, 0, 0, STEP);
  return n;
}

const run = (n: Night, seconds: number) => {
  for (let t = 0; t < seconds - STEP / 2; t += STEP) stepNight(n, 0, 0, STEP);
};

test("the General sleeps until the last delivery, then wakes on the ring", () => {
  const n = night(1, RING);
  n.chimney.delivered = DELIVERIES - 1;
  stepNight(n, 0, 0, STEP);
  expect(n.general.state).toBe("asleep");
  const { general: g, horde, wichtel: w } = awake();
  expect(g.state).toBe("march");
  expect(Math.hypot(horde.x[g.slot] - w.x, horde.y[g.slot] - w.y)).toBeCloseTo(RING, 0);
});

test("he marches in, telegraphs, charges along the aim he took, stands open, and does it again", () => {
  const n = awake();
  const { general: g, horde, wichtel: w } = n;
  horde.x[g.slot] = w.x + NEAR + 10;
  horde.y[g.slot] = w.y;
  const seen: string[] = [];
  for (let t = 0; t < 10; t += STEP) {
    if (seen.at(-1) !== g.state) seen.push(g.state);
    if (g.state === "charge") w.y = 135 + 50; // he walks off: the charge keeps its line
    stepNight(n, 0, 0, STEP);
  }
  expect(seen.slice(0, 6)).toEqual(["march", "telegraph", "charge", "open", "march", "telegraph"]);
});

test("he charges at where the Wichtel is as he starts to run, not where he was when the warning began", () => {
  const n = awake();
  const { general: g, horde, wichtel: w } = n;
  horde.x[g.slot] = w.x + NEAR - 1;
  horde.y[g.slot] = w.y;
  run(n, TELEGRAPH / 2);
  expect(g.state).toBe("telegraph");
  w.x = w.prevX = horde.x[g.slot]; // now straight below him
  w.y = w.prevY = horde.y[g.slot] + 80;
  run(n, TELEGRAPH / 2 + 2 * STEP);
  expect(g.state).toBe("charge");
  expect(g.aimX).toBeCloseTo(0);
  expect(g.aimY).toBeCloseTo(1);
});

test("from above he comes nearer before he stops, so all of him fits the wide view", () => {
  const n = awake();
  const { general: g, horde, wichtel: w } = n;
  horde.x[g.slot] = w.x;
  horde.y[g.slot] = w.y - NEAR + 5;
  stepNight(n, 0, 0, STEP);
  expect(g.state).toBe("march");
  horde.y[g.slot] = w.y - NEAR / FLAT + 1;
  stepNight(n, 0, 0, STEP);
  expect(g.state).toBe("telegraph");
});

test("the charge runs its fixed line for its fixed time", () => {
  const n = awake();
  const { general: g, horde, wichtel: w } = n;
  horde.x[g.slot] = w.x + NEAR - 1;
  horde.y[g.slot] = w.y;
  stepNight(n, 0, 0, STEP); // into telegraph
  expect(g.state).toBe("telegraph");
  run(n, TELEGRAPH);
  expect(g.state).toBe("charge");
  w.x = w.prevX = w.x + 200; // the Wichtel jumps away: the aim was taken as he started to run
  w.y = w.prevY = w.y + 200;
  const x = horde.x[g.slot];
  const y = horde.y[g.slot];
  run(n, CHARGE);
  expect(g.state).toBe("open");
  expect(horde.x[g.slot] - x).toBeCloseTo(-DASH * CHARGE, -1);
  expect(horde.y[g.slot] - y).toBeCloseTo(0, 0);
  run(n, OPEN);
  expect(g.state).not.toBe("open");
});

test("touching him costs cocoa only while he charges", () => {
  const n = awake();
  const { general: g, horde, wichtel: w } = n;
  g.state = "open";
  g.time = 1e9;
  horde.x[g.slot] = w.x + 4;
  horde.y[g.slot] = w.y;
  run(n, 0.5);
  expect(n.cocoa).toBe(COCOA);
  g.state = "charge";
  g.time = 1e9;
  horde.x[g.slot] = w.x + 4;
  stepNight(n, 0, 0, STEP);
  expect(n.cocoa).toBe(COCOA - 1);
});

test("pacifying him wins the night, and the night stops", () => {
  const n = awake();
  const { general: g, horde } = n;
  horde.least = 0; // past his shortest fight
  horde.hit(g.slot, horde.grump[g.slot]);
  stepNight(n, 0, 0, STEP);
  expect(n.won).toBe(true);
  const clock = n.clock;
  stepNight(n, 0, 0, STEP);
  expect(n.clock).toBe(clock);
});

test("the step that pacifies him neither bumps the last mug away nor opens the cards", () => {
  const n = awake();
  const { general: g, horde, wichtel: w } = n;
  n.cocoa = 1;
  n.joy = 1e9; // a full joy bar
  horde.spawnAt(w.x, w.y); // a Humbug on him
  horde.least = 0; // past his shortest fight
  horde.hit(g.slot, horde.grump[g.slot]);
  stepNight(n, 0, 0, STEP);
  expect(n.won).toBe(true);
  expect(n.asleep).toBe(false);
  expect(n.offer).toHaveLength(0);
});

test("Humbugs neither crowd him nor knock him off his spot when they bump the Wichtel", () => {
  const n = awake();
  const { general: g, horde, wichtel: w } = n;
  g.state = "open"; // he stands still
  g.time = 1e9;
  horde.x[g.slot] = w.x + 20; // within the bump's crowd
  horde.y[g.slot] = w.y;
  horde.spawnAt(w.x + 20, w.y + 5); // overlaps him
  horde.spawnAt(w.x, w.y); // bumps the Wichtel
  stepNight(n, 0, 0, STEP);
  expect(n.cocoa).toBe(COCOA - 1);
  expect([horde.x[g.slot], horde.y[g.slot]]).toEqual([w.x + 20, w.y]);
});

test("while he is dizzy a throw aims at him first, past a nearer Humbug", () => {
  const n = awake();
  const { general: g, horde, wichtel: w } = n;
  g.state = "open";
  g.time = 1e9;
  horde.x[g.slot] = w.x;
  horde.y[g.slot] = w.y - 100;
  horde.spawnAt(w.x + 40, w.y); // nearer, off to the side
  n.cookies.wait = STEP * 1.5; // after a step that marks him dizzy
  stepNight(n, 0, 0, STEP);
  stepNight(n, 0, 0, STEP);
  expect(n.cookies.vy[n.cookies.life.findIndex((life) => life > 0)]).toBeLessThan(-100);
});

test("his charge reaches a Wichtel who stands still", () => {
  const n = awake();
  const { general: g, horde, wichtel: w } = n;
  n.cookies.wait = 1e9;
  horde.x[g.slot] = w.x + NEAR + 5;
  horde.y[g.slot] = w.y;
  run(n, 1 + TELEGRAPH + CHARGE);
  expect(n.cocoa).toBe(COCOA - 1);
});

test("with no one else near, a throw of several cookies sends only one at him", () => {
  const n = awake();
  const { general: g, horde, wichtel: w } = n;
  n.tiers.count = 3;
  horde.x[g.slot] = w.x + 100;
  horde.y[g.slot] = w.y;
  n.cookies.wait = 0;
  stepNight(n, 0, 0, STEP);
  expect(n.cookies.life.filter((life) => life > 0)).toHaveLength(1);
});

test("a win brings him every crumb still in the snow, however far, and counts it", () => {
  const n = awake();
  n.dropped.drop(n.wichtel.x + 2000, n.wichtel.y);
  n.dropped.drop(n.wichtel.x, n.wichtel.y - 60);
  const { crumbs } = n;
  n.horde.least = 0; // past his shortest fight
  n.horde.hit(n.general.slot, n.horde.grump[n.general.slot]);
  stepNight(n, 0, 0, STEP);
  expect(n.won).toBe(true);
  expect(n.dropped.lying).toBe(2);
  run(n, 1.5);
  expect(n.crumbs - crumbs).toBe(2);
  expect(n.dropped.lying).toBe(0);
});

test("the night knows whether the General or a Humbug cost the last mug", () => {
  const n = awake();
  const { general: g, horde, wichtel: w } = n;
  horde.x[g.slot] = w.x;
  horde.y[g.slot] = w.y;
  g.state = "charge";
  g.time = 1;
  stepNight(n, 0, 0, STEP);
  expect(n.cocoa).toBe(COCOA - 1);
  expect(n.bumper).toBe(g.slot);
  n.safe = 0;
  g.state = "open";
  g.time = 1;
  horde.x[g.slot] = w.x + 100; // or he crowds the Humbug off the Wichtel
  const i = horde.spawnAt(w.x, w.y);
  stepNight(n, 0, 0, STEP);
  expect(n.bumper).toBe(i);
});

test("a win right after a bump leaves the Wichtel whole, not stuck mid-blink", () => {
  const n = awake();
  n.safe = 0.9;
  n.horde.least = 0; // past his shortest fight
  n.horde.hit(n.general.slot, n.horde.grump[n.general.slot]);
  stepNight(n, 0, 0, STEP);
  expect(n.won).toBe(true);
  expect(n.safe).toBe(0);
});

test("his charge counts as the General's hit even with a Humbug on the Wichtel too", () => {
  const n = night(1, RING); // Humbugs in the lower slots
  n.chimney.delivered = DELIVERIES;
  stepNight(n, 0, 0, STEP);
  const { general: g, horde, wichtel: w } = n;
  horde.x[0] = w.x + 8;
  horde.x[g.slot] = w.x - 10; // apart, or crowding pushes the Humbug off before it bumps
  horde.y[0] = horde.y[g.slot] = w.y;
  g.state = "charge";
  g.time = 1;
  stepNight(n, 0, 0, STEP);
  expect(n.cocoa).toBe(COCOA - 1);
  expect(n.bumper).toBe(g.slot);
});

test("a win calms every grump, and none drops a crumb for it", () => {
  const n = awake();
  for (let k = 0; k < 5; k++) n.horde.spawnAt(n.wichtel.x + 60 + k * 14, n.wichtel.y);
  n.horde.least = 0; // past his shortest fight
  n.horde.hit(n.general.slot, n.horde.grump[n.general.slot]);
  stepNight(n, 0, 0, STEP);
  expect(n.won).toBe(true);
  expect([...n.horde.alive.keys()].filter((i) => n.horde.grumpy(i))).toEqual([]);
  expect(n.dropped.lying).toBe(0);
});

test("a hit however hard empties his bar no faster than evenly over 20 s, so gift cards cannot melt him", () => {
  const n = awake();
  n.safe = Infinity;
  const woke = n.clock;
  while (!n.won && n.clock - woke < 60) {
    n.horde.hit(n.general.slot, 1000);
    stepNight(n, 0, 0, STEP);
  }
  expect(FIGHT).toBe(20);
  expect(n.clock - woke).toBeGreaterThanOrEqual(FIGHT - 2 * STEP);
  expect(n.clock - woke).toBeLessThan(FIGHT + 1);
});
