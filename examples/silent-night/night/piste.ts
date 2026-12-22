import Phaser from "phaser";
import { TILE } from "./ice";
import { drifts } from "./snow";
import { grass, lie, shade, tile, tracks, type Dot, type Random } from "./soil";

// The snowy mountain's ground, seamless: wind-blown snow in long ridges, stone showing through in the hollows, and the tracks of
// skis winding down it.

const SNOW = ["#3c5488", "#48649a", "#5674ae", "#6c8cc4", "#84a2d4"]; // a ridge's lee to its crest
const STONE = ["#36425f", "#435074", "#52608a"];
const EDGE = "#a9c2ea"; // the snow's lit rim round the stone
const TRACK = "#3a5082"; // a ski's groove, and
const LIP = "#90aede"; // the snow it pushed up
const BARE = 0.17; // of a drift's height the stone shows below
const TURN = (2 * Math.PI) / TILE; // whole waves of it leave no seam

const ragged = (x: number, y: number) =>
  lie(x, y) + 0.04 * Math.sin(TURN * (23 * x - 14 * y)) + 0.03 * Math.sin(TURN * (9 * x + 37 * y));
const bare = (x: number, y: number) => ragged(Math.round(x), Math.round(y)) < BARE + 0.05;

export function piste(scene: Phaser.Scene, key: string) {
  const random = new Phaser.Math.RandomDataGenerator(["mountain"]);
  tile(scene, key, (dot) => {
    for (let y = 0; y < TILE; y++) for (let x = 0; x < TILE; x++) dot(x, y, slope(x, y));
    drifts(dot, random, bare);
    for (const [from, waves, wide] of [
      [96, 2, 26],
      [340, 3, 18],
    ])
      ski(dot, from, waves, wide);
    tracks(dot, random, bare);
    grass(dot, random, bare);
    glitter(dot, random);
  });
}

/** Snow in ridges the wind left, or the stone where it blew it off. */
function slope(x: number, y: number) {
  const high = ragged(x, y);
  if (high < BARE)
    return ragged(x, y - 2) >= BARE
      ? "#28324c"
      : shade(STONE, high / BARE + 0.2 * Math.sin(x * 0.7 + y * 0.4), x, y);
  if (ragged(x, y + 1) < BARE || ragged(x, y - 1) < BARE) return EDGE;
  const ridge = Math.sin(
    TURN * (5 * x + 26 * y) + 2.4 * Math.sin(TURN * 3 * x) + 1.2 * Math.sin(TURN * 2 * y),
  );
  return shade(SNOW, lie(x, y) * 0.75 + ridge * 0.16 + 0.1, x, y);
}

/** Two grooves side by side from the tile's top to its foot, `waves` turns of `wide` px. */
function ski(dot: Dot, from: number, waves: number, wide: number) {
  for (let y = 0; y < TILE; y++) {
    const x = Math.round(from + Math.sin(TURN * waves * y) * wide);
    if (bare(x, y)) continue;
    for (const d of [0, 6]) {
      dot(x + d, y, TRACK);
      dot(x + d + 1, y, TRACK);
      dot(x + d + 2, y, LIP);
    }
  }
}

/** Snow crystals that catch the light. */
function glitter(dot: Dot, random: Random) {
  for (let k = 0; k < 900; k++) {
    const [x, y] = [random.between(0, TILE - 1), random.between(0, TILE - 1)];
    if (!bare(x, y)) dot(x, y, k % 3 ? "#a9c2ea" : "#eef4f8");
  }
}
