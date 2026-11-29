import { expect, test } from "vitest";
import { random } from "./random";

test("the same seed gives the same numbers, all in [0, 1)", () => {
  const a = random(7);
  const b = random(7);
  const numbers = Array.from({ length: 100 }, () => a());
  expect(numbers).toEqual(Array.from({ length: 100 }, () => b()));
  expect(numbers.every((n) => n >= 0 && n < 1)).toBe(true);
  expect(random(8)()).not.toBe(random(7)());
});
