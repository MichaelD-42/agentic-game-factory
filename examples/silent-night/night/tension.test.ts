import { expect, test } from "vitest";
import { NOTCHES, RELIEF, Tension } from "./tension";
import { night } from "./night";

/** A night with `grumps` Humbugs 40 px around the Wichtel and no others near. */
function crowded(grumps: number) {
  const n = night(1, 291);
  for (let i = 0; i < grumps; i++) {
    const angle = (i / grumps) * Math.PI * 2;
    n.horde.spawnAt(n.wichtel.x + Math.cos(angle) * 40, n.wichtel.y + Math.sin(angle) * 40);
  }
  return n;
}

function after(seconds: number, n = crowded(0), tension = new Tension()) {
  for (let t = 0; t < seconds; t += 1 / 60) tension.step(n, 1 / 60);
  return tension;
}

test("a crowd builds tension over seconds, not at once, and an empty field has none", () => {
  expect(after(10).notch).toBe(0);
  const n = crowded(20);
  const early = after(1, n).notch;
  expect(early).toBeLessThan(after(10, n).notch);
});

test("lost cocoa alone builds tension, and with a crowd it peaks", () => {
  const n = crowded(0);
  n.cocoa = 1;
  expect(after(20, n).notch).toBeGreaterThan(0);
  const worst = crowded(20);
  worst.cocoa = 1;
  expect(after(20, worst).notch).toBe(NOTCHES);
});

test("a delivery releases the tension at once, and it stays away for the relief", () => {
  const n = crowded(20);
  const tension = after(10, n);
  n.cheer = 1; // a delivery just landed
  tension.step(n, 1 / 60);
  expect(tension.notch).toBe(0);
  n.cheer = 0;
  expect(after(RELIEF - 1, n, tension)).toMatchObject({ notch: 0, relieved: true });
  expect(after(10, n, tension)).toMatchObject({ relieved: false });
  expect(tension.notch).toBeGreaterThan(0);
});

test("the General's telegraph and charge are the peak, his dizzy spell the release", () => {
  const n = crowded(0);
  const at = (state: typeof n.general.state) => {
    n.general.state = state;
    return after(0.01, n).notch;
  };
  expect(at("telegraph")).toBe(NOTCHES);
  expect(at("charge")).toBe(NOTCHES);
  expect(at("march")).toBeGreaterThan(0);
  expect(at("march")).toBeLessThan(NOTCHES);
  n.general.state = "open";
  expect(after(0.01, n)).toMatchObject({ notch: 0, relieved: true });
});

test("grumps stepping in and out of reach do not flicker the music", () => {
  const n = crowded(0);
  const { x, y } = n.wichtel;
  const slots = [0, 1, 2].map(() => n.horde.spawnAt(x + 40, y));
  const tension = after(10, n);
  const heard = new Set([tension.notch]);
  for (let k = 0; k < 10; k++) {
    for (const slot of slots) n.horde.x[slot] = x + (k % 2 ? 40 : 500);
    heard.add(after(1.2, n, tension).notch);
  }
  expect([...heard]).toEqual([1]);
});

test("a gift on his back builds tension", () => {
  const n = crowded(0);
  n.chimney.carrying = true;
  expect(after(10, n).notch).toBeGreaterThan(0);
});
