import { expect, test } from "vitest";
import { perks } from "../home/perks";
import { Baker, ROLLS } from "./baker";
import { DELIVERIES } from "./chimneys";
import { TELEGRAPH } from "./general";
import { BISCUIT, GINGER } from "./horde";
import { night, stepNight, type Night } from "./night";
import { nth } from "../home/nights";

const DT = 1 / 60;

/** Night 4 with its last delivery just landed: the Baker wakes on the next step, 100 px beside the Wichtel, nobody else about. */
function fight() {
  const n = night(1, 300, perks(), 3, nth("bakery"));
  n.horde.alive.fill(0);
  n.horde.count = 0;
  n.spawnIn = n.marchIn = 999;
  n.joy = -Infinity;
  n.chimney.delivered = DELIVERIES;
  n.cookies.wait = 999;
  stepNight(n, 0, 0, DT);
  n.horde.x[n.general.slot] = n.wichtel.x + 100;
  n.horde.y[n.general.slot] = n.wichtel.y;
  return n;
}
const run = (n: Night, seconds: number, mx = 0, my = 0) => {
  for (let t = 0; t < seconds; t += DT) {
    n.cookies.wait = 999;
    stepNight(n, mx, my, DT);
  }
};

test("night 4 ends on the Grumpy Baker, in the bakery", () => {
  const n = fight();
  expect(n.general).toBeInstanceOf(Baker);
  expect([n.general.name, n.place.ground]).toEqual(["Grumpy Baker", "bakery"]);
});

test("his dough lands round the Wichtel, costs no mug, and he wades through it slowly until he is out", () => {
  const n = fight();
  run(n, TELEGRAPH + 0.55);
  expect(n.general.dough!.left.filter((s) => s > 0)).toHaveLength(3);
  expect(n.cocoa).toBe(n.mugs);
  run(n, 0.1, 0, 1);
  const slow = n.pace;
  expect(slow).toBeLessThan(0.6);
  run(n, 1, 0, 1);
  expect(n.pace).toBe(1);
});

test("his rolling pin hits a Wichtel who stands still, and one who steps aside stays dry", () => {
  const still = fight();
  run(still, TELEGRAPH + 1.2);
  expect(still.cocoa).toBe(still.mugs - 1);
  const aside = fight();
  run(aside, TELEGRAPH);
  run(aside, 1.2, 0, 1);
  expect(aside.cocoa).toBe(aside.mugs);
  expect(Math.max(...aside.general.notes.vx.map(Math.abs))).toBeCloseTo(ROLLS, -1);
});

test("a gingerbread man calmed breaks into three biscuits, which one cookie each calms for good", () => {
  const n = fight();
  const { horde } = n;
  const i = horde.spawnAt(500, 500, GINGER);
  expect(horde.hit(i, horde.grump[i])).toBe(true);
  const biscuits = () => [...horde.kind.keys()].filter((k) => horde.grumpy(k) && horde.kind[k] === BISCUIT);
  const [first] = biscuits();
  expect(biscuits()).toHaveLength(3);
  expect(horde.grumpy(i) && horde.kind[i] === GINGER).toBe(false);
  expect(horde.hit(first, 99)).toBe(false); // fresh from the break
  run(n, 0.5);
  for (const k of biscuits()) expect(horde.hit(k, 1)).toBe(true);
  expect(biscuits()).toHaveLength(0);
});
