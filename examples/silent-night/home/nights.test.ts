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
  expect([0, 1, 2, 3, 4].map((k) => open(k, 4))).toEqual([true, true, true, true, false]);
  expect(first(4)).toBe(3); // the last open night, as the next unwon one is not built
});

test("one won night opens the village and chooses it; night 3 stays locked", () => {
  expect([0, 1, 2, 3, 4].map((k) => open(k, 1))).toEqual([true, true, false, false, false]);
  expect(first(1)).toBe(1);
});

test("two won nights open the lake and choose it; night 4 stays locked", () => {
  expect([0, 1, 2, 3, 4].map((k) => open(k, 2))).toEqual([true, true, true, false, false]);
  expect(first(2)).toBe(2);
});

test("three won nights open the factory and choose it; night 5 stays locked", () => {
  expect([0, 1, 2, 3, 4].map((k) => open(k, 3))).toEqual([true, true, true, true, false]);
  expect(first(3)).toBe(3);
});
