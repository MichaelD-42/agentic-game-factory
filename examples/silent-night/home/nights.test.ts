import { expect, test } from "vitest";
import { NIGHTS, count, first, open } from "./nights";

const opens = (won: number) => NIGHTS.map((_, k) => open(k, won)).filter(Boolean).length;

test("a new save opens night 1 alone and chooses it", () => {
  expect([opens(0), first(0)]).toEqual([1, 0]);
});

test("each won night opens the next and the map chooses it", () => {
  for (let k = 1; k < NIGHTS.length; k++)
    expect([opens((1 << k) - 1), first((1 << k) - 1)]).toEqual([k + 1, k]);
});

test("once every night is won all are open, and the map chooses the last", () => {
  const all = (1 << NIGHTS.length) - 1;
  expect([opens(all), first(all)]).toEqual([NIGHTS.length, NIGHTS.length - 1]);
});

test("a night not won before the furthest won one is open, and the map chooses it", () => {
  expect([opens(0b1011), first(0b1011)]).toEqual([5, 2]);
  expect(count(0b1011)).toBe(3);
});
