import Phaser from "phaser";
import { TILE } from "./ice";
import { drifts } from "./snow";
import { grass, lie, shade, stamp, tile, tracks, type Dot, type Random } from "./soil";

// The enchanted forest's floor, seamless: deep snow gone teal under the old firs, moss showing where it melted, roots
// under it, fir needles, and spores that glimmer.

const SNOW = ["#2e4a72", "#365780", "#41678f", "#5079a0"]; // a hollow to a drift's lit side
const MOSS = ["#2a5250", "#2f6350", "#3a7450", "#4d8a56"]; // from the snow's shade to its thick middle
const RIM = "#9dbbd8"; // the melting snow's lit edge, and
const SHADOW = "#203a4e"; // what it throws on the moss
const TUFT = [
  [0, 0],
  [1, 0],
  [-1, 1],
  [0, 1],
  [1, 1],
  [2, 1],
];
const ROOT = ["#2b2c3e", "#4a4354"]; // its shade, and its bark
const BARE = 0.27; // of a drift's height the moss shows below
const SPORES = ["#7fd8e0", "#b79cf0", "#e39ac8"];
const NEEDLE = [
  [0, 0],
  [1, 0],
  [2, 1],
];

const bare = (x: number, y: number) => lie(x, y) < BARE;

export function moss(scene: Phaser.Scene, key: string) {
  const random = new Phaser.Math.RandomDataGenerator(["moss"]);
  tile(scene, key, (dot) => {
    for (let y = 0; y < TILE; y++) for (let x = 0; x < TILE; x++) dot(x, y, floor(x, y));
    drifts(dot, random, (x, y) => ragged(Math.round(x), Math.round(y)) < BARE + 0.06);
    for (let k = 0; k < 420; k++) tuft(dot, random);
    for (let k = 0; k < 9; k++) root(dot, random);
    for (let k = 0; k < 260; k++)
      stamp(dot, random.between(0, TILE - 1), random.between(0, TILE - 1), NEEDLE, "#294766");
    tracks(dot, random, bare);
    grass(dot, random, bare);
    for (let k = 0; k < 420; k++)
      dot(random.between(0, TILE - 1), random.between(0, TILE - 1), k % 3 ? "#8fb2d8" : "#dcebf6");
    for (let k = 0; k < 90; k++) spore(dot, random);
  });
}

const TURN = (2 * Math.PI) / TILE; // whole waves of it leave no seam
/** How high the snow lies, its hollows' edges ragged. */
const ragged = (x: number, y: number) =>
  lie(x, y) + 0.03 * Math.sin(TURN * (31 * x + 12 * y)) + 0.025 * Math.sin(TURN * (17 * x - 43 * y));

/** Snow, melted down to the moss in its hollows: a lit rim round each, its shadow inside. */
function floor(x: number, y: number) {
  const high = ragged(x, y);
  if (high >= BARE)
    return ragged(x, y - 2) < BARE || ragged(x, y + 1) < BARE ? RIM : shade(SNOW, lie(x, y), x, y);
  return ragged(x, y - 3) >= BARE ? SHADOW : shade(MOSS, (1 - high / BARE) * 1.6, x, y);
}

/** A cushion of moss, lit on top. */
function tuft(dot: Dot, random: Random) {
  const [x, y] = [random.between(0, TILE - 1), random.between(0, TILE - 1)];
  if (ragged(x, y) > BARE - 0.05) return;
  stamp(dot, x, y + 1, TUFT, "#2a5a4a");
  stamp(dot, x, y, TUFT, "#4d8a56");
  dot(x, y - 1, "#86bd74");
  dot(x + 1, y - 1, "#6ca866");
}

/** A root running just under the snow, thinning out as it goes. */
function root(dot: Dot, random: Random) {
  let [x, y] = [random.between(0, TILE - 1), random.between(0, TILE - 1)];
  let way = random.frac() * Math.PI * 2;
  const long = random.between(50, 110);
  for (let k = 0; k < long; k++) {
    way += (random.frac() - 0.5) * 0.35;
    [x, y] = [x + Math.cos(way), y + Math.sin(way) * 0.7];
    const wide = Math.ceil(3 * (1 - k / long));
    for (let d = 0; d < wide; d++) dot(Math.round(x), Math.round(y) + d, ROOT[1]);
    dot(Math.round(x), Math.round(y) - 1, "#9dbbd8");
    dot(Math.round(x), Math.round(y) + wide, ROOT[0]);
  }
}

/** A few of them together, one brighter. */
function spore(dot: Dot, random: Random) {
  const [x, y] = [random.between(0, TILE - 1), random.between(0, TILE - 1)];
  if (!bare(x, y) && random.frac() < 0.6) return; // most lie on the moss
  const tone = random.pick(SPORES);
  for (let k = 0; k < 3; k++) dot(x + random.between(-4, 4), y + random.between(-3, 3), tone);
}
