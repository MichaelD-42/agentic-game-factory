import { expect, test } from "vitest";
import { onBelt } from "./belts";
import { onIce } from "./ice";
import { random } from "./random";
import { belongs, furnish } from "./furnish";
import { scenery } from "./scenery";

const PERIOD = 1536;

/** What `furnish` stands on a ground, by seed. */
function stood(ground: Parameters<typeof furnish>[0], seed: number) {
  const rand = random(seed);
  const between = (a: number, b: number) => a + Math.floor(rand() * (b - a + 1));
  const pick = <T>(all: readonly T[]) => all[Math.floor(rand() * all.length)];
  const at: [number, number, string][] = [];
  furnish(ground, PERIOD, { between, pick } as Parameters<typeof furnish>[2], (x, y, key) =>
    at.push([x, y, key]),
  );
  return at;
}

test("every prop is an even grid", () => {
  for (const [key, rows] of scenery()) expect(new Set(rows.map((row) => row.length)).size, key).toBe(1);
});

test.each([
  ["village", ["snowman", "lamp", "fence", "well"]],
  ["lake", ["reeds", "hole", "boat"]],
  ["factory", ["crate", "gears", "toys"]],
  ["castle", ["statue", "banner", "brazier"]],
] as const)("the %s gets every one of its props, and night 1's woods none", (ground, keys) => {
  const seen = [1, 2, 3].flatMap((seed) => stood(ground, seed).map(([, , key]) => key));
  expect(new Set(seen)).toEqual(new Set(keys));
  expect(stood("woods", 1)).toEqual([]);
});

test("holes and boats lie on the ice, and nothing stands on ice or a belt", () => {
  for (const ground of ["lake", "factory", "castle"] as const)
    for (const [x, y, key] of stood(ground, 1)) {
      expect(belongs(key, x, y)).toBe(true);
      if (ground === "factory") expect(onBelt(x, y)).toBe(0);
      else expect(onIce(x, y), key).toBe(key === "hole" || key === "boat");
    }
});
