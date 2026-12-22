import type Phaser from "phaser";

// Which firs, bushes, stumps and logs grow where the woods' and the lake's trees stand; paint/ paints them.

/** Snow on the firs, with how often each look grows: every tree size comes in every look. */
const SNOW: [name: string, weight: number][] = [
  ["bare", 1],
  ["edged", 3],
  ["dusted", 3],
  ["snowy", 3],
  ["covered", 2],
];

/** Tree texture keys, each repeated by its look's weight, so a random pick follows the weights. */
export const TREES = SNOW.flatMap(([name, weight]) =>
  Array.from({ length: weight }, () => [`fir-${name}`, `fir-mid-${name}`, `sapling-${name}`]).flat(),
);
export const BUSH_KEYS = ["bush-bare", "bush-dusted", "bush-snowy"];
export const PROPS = ["stump", "stump", "log", "log", "log-short", ...BUSH_KEYS];
export const SMALL = TREES.filter((key) => !/^fir-[a-z]+$/.test(key)); // lone trees: mid firs and saplings
const THICKETS = 30; // clumps of firs with open snow between them
export const OLD = 46; // in the enchanted forest, which has stood longer
const PER_THICKET = 5;
const SPREAD = 40; // px a thicket's trees stray from its centre
export const LONERS = 24;
export const SCATTERED = 46; // stumps, logs and bushes in the open snow

/** Clumps of firs with open snow between, lone trees, and stumps, logs and bushes, over a square `period`. */
export function grove(
  period: number,
  random: Pick<Phaser.Math.RandomDataGenerator, "between" | "normal" | "pick" | "frac">,
  plant: (x: number, y: number, key: string) => void,
  thickets = THICKETS,
) {
  for (let t = 0; t < thickets; t++) {
    const cx = random.between(0, period - 1);
    const cy = random.between(0, period - 1);
    for (let i = 0; i < PER_THICKET; i++) {
      const key = random.frac() < 0.2 ? random.pick(BUSH_KEYS) : random.pick(TREES);
      plant(cx + random.normal() * SPREAD, cy + random.normal() * SPREAD * 0.6, key);
    }
  }
  for (let i = 0; i < LONERS; i++) {
    plant(random.between(0, period - 1), random.between(0, period - 1), random.pick(SMALL));
  }
  for (let i = 0; i < SCATTERED; i++) {
    plant(random.between(0, period - 1), random.between(0, period - 1), random.pick(PROPS));
  }
}
