import { expect, test } from "vitest";
import { PERKS, buy, perks } from "./perks";

test("a perk costs its tier's price and raises its tier", () => {
  const stash = { crumbs: 100, perks: perks() };
  expect(buy(stash, "magnet")).toBe(true);
  expect(stash).toEqual({ crumbs: 100 - PERKS.magnet[0], perks: { ...perks(), magnet: 1 } });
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
