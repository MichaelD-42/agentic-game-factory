import { expect, test } from "vitest";
import { PERKS, WORKSHOP, buy, perks } from "./perks";
import { parse } from "./stash";
import { night } from "../night/night";

test("a perk costs its tier's price and raises its tier", () => {
  const stash = { crumbs: 300, perks: perks() };
  expect(buy(stash, "magnet")).toBe(true);
  expect(stash).toEqual({ crumbs: 300 - PERKS.magnet[0], perks: { ...perks(), magnet: 1 } });
});

test("too few crumbs buy nothing", () => {
  const stash = { crumbs: PERKS.cards[0] - 1, perks: perks() };
  expect(buy(stash, "cards")).toBe(false);
  expect(stash).toEqual({ crumbs: PERKS.cards[0] - 1, perks: perks() });
});

test("a perk at its top tier sells no more", () => {
  const stash = { crumbs: 10_000, perks: perks() };
  for (const _ of PERKS.cocoa) expect(buy(stash, "cocoa")).toBe(true);
  const left = stash.crumbs;
  expect(buy(stash, "cocoa")).toBe(false);
  expect(stash.crumbs).toBe(left);
  expect(stash.perks.cocoa).toBe(PERKS.cocoa.length);
});

test("a Workshop unlock sells once at its one price, then stays bought in the save", () => {
  for (const k of WORKSHOP) {
    const stash = { crumbs: 1000, perks: perks(), nights: 0, met: 0, frost: 0, frosted: 0, hung: 0 };
    expect(buy(stash, k)).toBe(true);
    expect(stash.crumbs).toBe(1000 - PERKS[k][0]);
    expect(buy(stash, k)).toBe(false);
    expect(parse(JSON.stringify({ ...stash, places: {} })).perks[k]).toBe(1);
  }
  expect(parse('{"crumbs":5,"perks":{"cocoa":1}}').perks.baubles).toBe(0); // an old save holds none
});

// What it all costs in nights of crumbs is a balance bar: balance.test.ts.
test("the Workshop's gifts cost more than its passives", () => {
  const gifts = ["baubles", "star", "reindeer"] as const;
  const passives = ["scarf", "lantern", "sock"] as const;
  expect([...WORKSHOP].sort()).toEqual([...gifts, ...passives].sort());
  const cost = (k: (typeof WORKSHOP)[number]) => PERKS[k][0];
  expect(Math.min(...gifts.map(cost))).toBeGreaterThan(Math.max(...passives.map(cost)));
});

test("the Banish perk sells once at its price and makes a night's Banishes 3", () => {
  const stash = { crumbs: PERKS.banish[0] as number, perks: perks() };
  expect(night(1, 2000, stash.perks).banishes).toBe(2);
  expect(buy(stash, "banish")).toBe(true);
  expect(stash.crumbs).toBe(0);
  expect(night(1, 2000, stash.perks).banishes).toBe(3);
  stash.crumbs = 1000;
  expect(buy(stash, "banish")).toBe(false);
});
