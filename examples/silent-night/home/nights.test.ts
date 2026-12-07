import { expect, test } from "vitest";
import { NIGHTS, first, open } from "./nights";

test("the map has five night signs", () => {
  expect(NIGHTS).toHaveLength(5);
});

test("a new save opens night 1 alone and chooses it", () => {
  expect([0, 1, 2, 3, 4].map((k) => open(k, 0))).toEqual([true, false, false, false, false]);
  expect(first(0)).toBe(0);
});

test("a night not built yet stays locked whatever the save says", () => {
  expect([0, 1, 2, 3, 4].map((k) => open(k, 4))).toEqual([true, false, false, false, false]);
  expect(first(4)).toBe(0); // the last open night, as the next unwon one is not built
});
