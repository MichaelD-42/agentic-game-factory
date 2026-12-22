import { readFileSync, readdirSync } from "node:fs";
import { expect, test } from "vitest";
import { EFFECTS } from "../paint/effects";
import { PICTURES } from "../paint/night";
import { painted } from "./looks";
import at from "./sheet.json";

test("every picture the painter knows lies on the sheet, under its own name", () => {
  const keys = [...PICTURES, ...EFFECTS].map(([key]) => key);
  expect(new Set(keys).size).toBe(keys.length);
  expect(Object.keys(at).sort()).toEqual([...keys].sort()); // else run bun paint/paint.ts
});

test("every boss is painted in the same frames, towering over the body he bumps with", () => {
  const frames = (boss: string) =>
    Object.keys(at).filter((key) => new RegExp(`^${boss}-[a-z]+-\\d$`).test(key) && !key.includes("stride"));
  const general = frames("general").map((key) => key.replace("general-", ""));
  expect(general).toHaveLength(20);
  for (const boss of ["choir", "frost", "baker", "colonel", "king"]) {
    expect(
      frames(boss)
        .map((key) => key.replace(`${boss}-`, ""))
        .sort(),
    ).toEqual([...general].sort());
    expect(painted(boss).tall).toBeGreaterThan(80);
  }
});

test("the night names no figure the sheet lacks", () => {
  const FIGURE =
    /"((?:humbug|party|cottage|hut|fir|sapling|xmas-tree|campfire|chapel)-[a-z0-9~-]*[a-z0-9])"/g;
  const named = readdirSync(import.meta.dirname)
    .filter((file) => /^(?!.*test).*\.ts$/.test(file))
    .flatMap((file) => [...readFileSync(`${import.meta.dirname}/${file}`, "utf8").matchAll(FIGURE)])
    .map(([, key]) => key);
  expect(named.length).toBeGreaterThan(10);
  expect(named.filter((key) => !(key in at))).toEqual([]);
});
