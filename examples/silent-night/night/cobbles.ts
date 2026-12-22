import Phaser from "phaser";
import { TILE } from "./ice";
import { drifts } from "./snow";
import { fold, grass, lie, shade, tile, tracks, type Dot, type Random } from "./soil";

// The Christmas market's ground, seamless: snow, and the square's cobbles swept clear along two broad aisles between the booths, with
// straw, needles and the snow trodden into their joints.

export const AISLE = 56; // px across an aisle
export const AISLES = [184, 300]; // px into the tile where the aisle across and the aisle down run

const SNOW = ["#3a5080", "#445e91", "#506ea4", "#6484b9"]; // a hollow to a drift's lit side
const STONES = [
  ["#3a4664", "#465474"],
  ["#424c68", "#4f5b7a"],
  ["#3f4a70", "#4b587e"],
  ["#4a5470", "#586482"],
];
const JOINT = "#28324c";
const LIT = "#6c7a9c";
const STONE = 12.8; // px: 40 of them a row, so the tile's repeat shows no seam
const ROW = 8;
const EDGE = 5; // px of snow blown over an aisle's edge, ragged

/** px (x, y) lies inside the nearer aisle, below 0 off both. */
function inside(x: number, y: number) {
  const [across, down] = AISLES;
  const half = AISLE / 2;
  return half - Math.min(Math.abs(fold(y) - across - half), Math.abs(fold(x) - down - half));
}

export function cobbles(scene: Phaser.Scene, key: string) {
  const random = new Phaser.Math.RandomDataGenerator(["market"]);
  const tones = Array.from({ length: (TILE / ROW) * 40 }, () => random.between(0, STONES.length - 1));
  const bare = (x: number, y: number) => inside(x, y) > -4;
  tile(scene, key, (dot) => {
    for (let y = 0; y < TILE; y++)
      for (let x = 0; x < TILE; x++) {
        const deep = inside(x, y) + Math.sin(x * 0.37 + y * 0.23) * 1.6 + (lie(x, y) - 0.5) * 6;
        if (deep > EDGE) dot(x, y, cobble(x, y, tones));
        else if (deep > EDGE - 1.6)
          dot(x, y, "#8ea9d2"); // the swept snow's bank
        else dot(x, y, shade(SNOW, lie(x, y), x, y));
      }
    drifts(dot, random, bare);
    tracks(dot, random, bare);
    grass(dot, random, bare);
    litter(dot, random);
    for (let i = 0; i < 600; i++) {
      const [x, y] = [random.between(0, TILE - 1), random.between(0, TILE - 1)];
      if (!bare(x, y)) dot(x, y, i % 3 ? "#a9c2ea" : "#eef4f8");
    }
  });
}

/** A round-cornered stone, lit on its upper edge, each of a tone of its own; snow lies in some joints. */
function cobble(x: number, y: number, tones: number[]) {
  const row = Math.floor(y / ROW);
  const along = fold(x + (row % 2) * (STONE / 2));
  const stone = Math.floor(along / STONE);
  const [u, v] = [along % STONE, y % ROW];
  const corner = Math.min(u, STONE - 1 - u) + Math.min(v, ROW - 1 - v);
  if (v === 0 || u < 1 || corner < 2) return lie(y, x) > 0.72 ? "#7d94bc" : JOINT;
  if (v === 1) return LIT;
  return shade(STONES[tones[row * 40 + stone]], 1 - v / ROW, x, y);
}

/** Straw and fir needles dropped on the stones. */
function litter(dot: Dot, random: Random) {
  for (let k = 0; k < 260; k++) {
    const [x, y] = [random.between(0, TILE - 1), random.between(0, TILE - 1)];
    if (inside(x, y) < EDGE + 2) continue;
    const slope = random.pick([-1, 0, 1]);
    for (let d = 0; d < 3; d++) dot(x + d, y + Math.round((d * slope) / 2), k % 3 ? "#35594f" : "#8d8468");
  }
}
