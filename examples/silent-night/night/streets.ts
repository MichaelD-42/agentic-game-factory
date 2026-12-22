import type Phaser from "phaser";
import { AISLE, AISLES } from "./cobbles";
import { TILE } from "./ice";
import type { Place } from "./places";
import { LANE, LANES } from "./snow";
import { looksOf } from "./scenery";
import { LONERS, PROPS, SCATTERED, TREES } from "./woods";

// Where the village's cottages and the Christmas market's booths stand: along both banks of the lanes their ground tile has.

/** The village's: paint/house.ts builds them. */
export const HOUSES = [...Array.from({ length: 8 }, (_, k) => `cottage-${k}`), "chapel-0"];

type Plant = (x: number, y: number, key: string) => void;
type Random = Phaser.Math.RandomDataGenerator;
/** A tile's lanes, one across and one down it, and what stands along them. */
type Lanes = {
  at: readonly number[]; // px into the tile the lane across and the lane down run
  wide: number; // px across a lane
  keys: string[];
  every: number; // px between two along a lane, give or take a third
  tall: number; // px the tallest stands
  aside: number; // px beside a lane the middle of one stands
  clear: number; // px from the middle of the other lane none stands
  back: number; // the share of places on the lanes' other sides taken
};

const VILLAGE: Lanes = {
  at: LANES,
  wide: LANE,
  keys: HOUSES,
  every: 210,
  tall: 68,
  aside: 44,
  clear: 58,
  back: 0.45,
};
const MARKET: Lanes = {
  at: AISLES,
  wide: AISLE,
  keys: looksOf("booth"),
  every: 150,
  tall: 74,
  aside: 48,
  clear: 74,
  back: 0.35,
};

/** All along the lanes over a square `period`, with firs and small things in the yards between. */
export function streets(ground: Place["ground"], period: number, random: Random, plant: Plant) {
  const lanes = ground === "market" ? MARKET : VILLAGE;
  const tiles = period / TILE;
  for (let t = 0; t < tiles * tiles; t++)
    street(plant, random, lanes, [(t % tiles) * TILE, Math.floor(t / tiles) * TILE]);
  for (let i = 0; i < LONERS; i++)
    plant(random.between(0, period - 1), random.between(0, period - 1), random.pick(TREES));
  for (let i = 0; i < SCATTERED; i++)
    plant(random.between(0, period - 1), random.between(0, period - 1), random.pick(PROPS));
}

/** One tile's, its corner at (left, top): along both banks of the lane across, and beside the lane down. */
function street(plant: Plant, random: Random, lanes: Lanes, [left, top]: [number, number]) {
  const { wide, keys, every, tall, aside, clear, back } = lanes;
  const [across, down] = lanes.at;
  for (let along = 16; along < TILE; along += every * (2 / 3 + (2 / 3) * random.frac())) {
    if (Math.abs(along - down - wide / 2) > clear) {
      plant(left + along, top + across - 2, random.pick(keys)); // its door on the lane
      if (random.frac() < back) plant(left + along + 8, top + across + wide + tall + 2, random.pick(keys)); // its back to it
    }
    if (Math.abs(along - across - wide / 2) > clear && random.frac() < back)
      plant(left + down + (random.frac() < 0.5 ? -aside : wide + aside), top + along, random.pick(keys));
  }
}
