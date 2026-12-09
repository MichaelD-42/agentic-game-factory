import { expect, test } from "vitest";
import { choir } from "./choirs";

test("every Choirmaster frame is 44 px tall and of one width, and none clips his baton at an edge", () => {
  for (const [key, rows] of choir()) {
    expect(rows, key).toHaveLength(44);
    expect(new Set(rows.map((row) => row.length)).size, key).toBe(1);
    expect(
      rows.some((row) => row[0] !== "." || row.at(-1) !== "."),
      key,
    ).toBe(false);
  }
});
