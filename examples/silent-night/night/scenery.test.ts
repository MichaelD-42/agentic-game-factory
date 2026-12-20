import { expect, test } from "vitest";
import { onBelt } from "./belts";
import { onIce } from "./ice";
import { random } from "./random";
import { AFLOAT, SETS, belongs, furnish } from "./furnish";
import { SPRITES, kindOf, scenery } from "./scenery";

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

const GROUNDS = ["woods", "village", "lake", "factory", "castle"] as const;

test.each(GROUNDS)("the %s gets at least ten kinds of props, every one in every look", (ground) => {
  const seen = new Set(
    Array.from({ length: 12 }, (_, seed) => stood(ground, seed).map(([, , key]) => key)).flat(),
  );
  const kinds = new Set(SETS[ground]);
  expect(kinds.size).toBeGreaterThanOrEqual(10);
  expect([...seen].sort()).toEqual(
    Object.keys(SPRITES)
      .filter((key) => kinds.has(kindOf(key)))
      .sort(),
  );
});

test.each(GROUNDS)(
  "in the %s no two of a kind stand within 190 px, the seam of the period included",
  (ground) => {
    const all = stood(ground, 1);
    expect(all.length).toBeGreaterThan(80);
    const near = (a: number, b: number) => Math.min(Math.abs(a - b), PERIOD - Math.abs(a - b));
    all.forEach(([x, y, key], i) => {
      for (const [ax, ay, other] of all.slice(i + 1))
        if (kindOf(other) === kindOf(key))
          expect(Math.hypot(near(x, ax), near(y, ay))).toBeGreaterThanOrEqual(190);
    });
  },
);

test("boats, seals and skates lie on the ice, and nothing else stands on ice or a belt", () => {
  for (const ground of ["lake", "factory", "castle"] as const)
    for (const [x, y, key] of stood(ground, 1)) {
      expect(belongs(ground, key, x, y)).toBe(true);
      if (ground === "factory") expect(onBelt(x, y)).toBe(0);
      else expect(onIce(x, y), key).toBe(AFLOAT.includes(kindOf(key)));
    }
});
