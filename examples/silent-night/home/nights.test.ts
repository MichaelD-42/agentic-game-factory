import { expect, test } from "vitest";
import { NIGHTS, first, open } from "./nights";

test("the map has six night signs", () => {
  expect(NIGHTS).toHaveLength(6);
});

test("a new save opens night 1 alone and chooses it", () => {
  expect([0, 1, 2, 3, 4, 5].map((k) => open(k, 0))).toEqual([true, false, false, false, false, false]);
  expect(first(0)).toBe(0);
});

test("five won nights open the castle and choose it", () => {
  expect([0, 1, 2, 3, 4, 5].map((k) => open(k, 5))).toEqual([true, true, true, true, true, true]);
  expect(first(5)).toBe(5);
});

test("after night 6 every sign is open, and the map chooses the castle", () => {
  expect([0, 1, 2, 3, 4, 5].map((k) => open(k, 6))).toEqual([true, true, true, true, true, true]);
  expect(first(6)).toBe(5); // the last night, as there is none after it
});

test("one won night opens the village and chooses it; night 3 stays locked", () => {
  expect([0, 1, 2, 3, 4, 5].map((k) => open(k, 1))).toEqual([true, true, false, false, false, false]);
  expect(first(1)).toBe(1);
});

test("two won nights open the lake and choose it; night 4 stays locked", () => {
  expect([0, 1, 2, 3, 4, 5].map((k) => open(k, 2))).toEqual([true, true, true, false, false, false]);
  expect(first(2)).toBe(2);
});

test("three won nights open the bakery and choose it; night 5 stays locked", () => {
  expect([0, 1, 2, 3, 4, 5].map((k) => open(k, 3))).toEqual([true, true, true, true, false, false]);
  expect(first(3)).toBe(3);
});
