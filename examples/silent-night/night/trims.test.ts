import { expect, test } from "vitest";
import { trims } from "./trims";

test("every festive sprite is an even grid under its own name", () => {
  const all = trims();
  for (const [key, rows] of all) expect(new Set(rows.map((row) => row.length)).size, key).toBe(1);
  expect(new Set(all.map(([key]) => key)).size).toBe(all.length);
});
