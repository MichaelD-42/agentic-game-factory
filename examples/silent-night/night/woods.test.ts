import { expect, test } from "vitest";
import { BUSH_KEYS, PROPS, SMALL, TREES, grove } from "./woods";

/** Every plant of a grove over 1536 px whose dice always roll `frac` and a normal of 1. */
function plants(frac: number) {
  const dice = {
    frac: () => frac,
    between: (min: number, max: number) => min + Math.floor(frac * (max - min + 1)),
    normal: () => 1,
    pick: <T>(items: T[]) => items[Math.floor(frac * items.length)],
  };
  const planted: [number, number, string][] = [];
  grove(1536, dice, (x, y, key) => planted.push([x, y, key]));
  return planted;
}

test("the woods plant 46 thickets of 7, 34 lone small trees and 70 props, all inside the period", () => {
  const planted = plants(0.9999);
  expect(planted).toHaveLength(46 * 7 + 34 + 70);
  expect(planted[0]).toEqual([1535 + 34, 1535 + 34 * 0.6, TREES.at(-1)]); // a thicket strays 34 px across, 0.6 of it deep
  expect(planted[46 * 7]).toEqual([1535, 1535, SMALL.at(-1)]);
  expect(planted.at(-1)).toEqual([1535, 1535, PROPS.at(-1)]);
});

test("a fifth of a thicket's plants are bushes", () => {
  expect(plants(0.1)[0][2]).toBe(BUSH_KEYS[0]);
  expect(plants(0.2)[0][2]).toBe(TREES[Math.floor(0.2 * TREES.length)]);
});
