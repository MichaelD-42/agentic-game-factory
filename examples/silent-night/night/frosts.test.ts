import { expect, test } from "vitest";
import { choir } from "./choirs";
import { frost } from "./frosts";

test("every Frost Grump frame is 44 px tall and of one width, none clipped at an edge, under every boss frame name", () => {
  const frames = frost();
  for (const [key, rows] of frames) {
    expect(rows, key).toHaveLength(44);
    expect(new Set(rows.map((row) => row.length)).size, key).toBe(1);
    expect(
      rows.some((row) => row[0] !== "." || row.at(-1) !== "."),
      key,
    ).toBe(false);
  }
  expect(new Set(frames.map(([key]) => key.replace("frost-", "")))).toEqual(
    new Set(choir().map(([key]) => key.replace("choir-", ""))),
  );
});
