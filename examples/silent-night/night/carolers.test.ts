import { expect, test } from "vitest";
import { CAROLER, GRUMP, Horde, SPEED, STOP } from "./horde";
import { CHOIRS, GROUP, choir } from "./carolers";
import { night, stepNight } from "./night";
import { SPEED as WALK, wichtel } from "./walk";
import { random } from "./random";

const STEP = 1 / 60;
const FAR = 2000; // the ring: the night's first Humbugs stay out of the way

test("a caroler walks in like a Humbug and stops 60 px from the Wichtel to sing", () => {
  const horde = new Horde();
  horde.spawnAt(200, 0, CAROLER);
  horde.step(0, 0, 1, FAR, random(1));
  expect(horde.x[0]).toBeCloseTo(200 - SPEED);
  for (let t = 0; t < 5; t += STEP) horde.step(0, 0, STEP, FAR, random(1));
  expect(horde.x[0]).toBeGreaterThanOrEqual(STOP - 1);
  expect(horde.x[0]).toBeLessThan(STOP + 1);
});

test("carolers come in groups of three, close together on the ring, as tough as a Humbug", () => {
  const horde = new Horde();
  horde.tough = 5;
  const w = wichtel(0, 0);
  choir(horde, w, 300, random(2));
  expect(horde.count).toBe(3);
  for (let i = 0; i < 3; i++) {
    expect(horde.kind[i]).toBe(CAROLER);
    expect(horde.full[i]).toBe(GRUMP + 5);
    expect(Math.hypot(horde.x[i], horde.y[i])).toBeCloseTo(300, -1);
    expect(Math.hypot(horde.x[i] - horde.x[0], horde.y[i] - horde.y[0])).toBeLessThan(40);
  }
});

test(`${CHOIRS} groups sing at once at most: one more comes only once a whole group's worth is calmed`, () => {
  const horde = new Horde();
  const w = wichtel(0, 0);
  for (let k = 0; k <= CHOIRS; k++) choir(horde, w, 300, random(k));
  expect(horde.count).toBe(CHOIRS * GROUP);
  horde.hit(0, 99);
  choir(horde, w, 300, random(9));
  expect(horde.count).toBe(CHOIRS * GROUP); // one short of full groups singing: one more group would break the cap
  horde.hit(1, 99);
  horde.hit(2, 99);
  choir(horde, w, 300, random(10));
  expect(horde.count).toBe((CHOIRS + 1) * GROUP);
});

test("inside a singer's 40 px song ring the Wichtel walks at 60 % speed, outside at full", () => {
  const n = night(1, FAR, undefined, 0, 1);
  n.safe = 999;
  n.spawnIn = 999;
  n.joy = -Infinity;
  const { wichtel: w, horde } = n;
  const singer = horde.spawnAt(w.x, w.y, CAROLER);
  horde.grump[singer] = 99;
  /** px/s he walks one step with the singer held `apart` px below him. */
  const pace = (apart: number) => {
    const x = w.x;
    horde.x[singer] = w.x;
    horde.y[singer] = w.y + apart;
    stepNight(n, 1, 0, STEP);
    return (w.x - x) / STEP;
  };
  expect(pace(36)).toBeCloseTo(0.6 * WALK, 3); // inside the ring
  expect(pace(44)).toBeCloseTo(WALK, 3); // just outside it
});
