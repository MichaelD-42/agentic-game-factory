import Phaser from "phaser";
import { TILE } from "./ice";
import { lie, shade, stamp, tile, type Dot, type Random } from "./soil";

// The Christmas bakery's floor, seamless: a chequer of clay and slate tiles, worn and chipped, with icing sugar trodden about, star cookies, crumbs and a
// paw print of whoever stole them.

const SIDE = 32; // px a tile is wide, and half as tall again as it looks from above
const CLAY = ["#4f302c", "#5c3833", "#66403a"];
const SLATE = ["#36384a", "#3f4256", "#484c62"];
const FLOUR = ["#7d727c", "#948893", "#a99da6"];

export function tiles(scene: Phaser.Scene, key: string) {
  const random = new Phaser.Math.RandomDataGenerator(["tiles"]);
  tile(scene, key, (dot) => {
    for (let y = 0; y < TILE; y++) for (let x = 0; x < TILE; x++) dot(x, y, laid(x, y));
    for (let k = 0; k < 26; k++) chip(dot, random);
    for (let k = 0; k < 9; k++) flour(dot, random);
    for (let k = 0; k < 90; k++)
      stamp(
        dot,
        random.between(0, TILE - 1),
        random.between(0, TILE - 1),
        CRUMB,
        random.pick(["#8a5f3c", "#74492f"]),
      );
    for (let k = 0; k < 7; k++) star(dot, random);
    for (let k = 0; k < 4; k++) paws(dot, random);
  });
}

/** A tile's colour at (x, y): dark in the joint, lit along its upper edge. */
function laid(x: number, y: number) {
  const [u, v] = [x % SIDE, y % SIDE];
  if (u === 0 || v === 0) return "#221d26";
  const tones = (Math.floor(x / SIDE) + Math.floor(y / SIDE)) % 2 ? CLAY : SLATE;
  if (v === 1 || u === 1) return tones[2];
  if (v === SIDE - 1 || u === SIDE - 1) return tones[0];
  return shade(tones, lie(x, y), x, y);
}

/** A corner knocked off a tile. */
function chip(dot: Dot, random: Random) {
  const x = random.between(0, TILE / SIDE - 1) * SIDE;
  const y = random.between(0, TILE / SIDE - 1) * SIDE;
  const size = random.between(3, 6);
  for (let a = 1; a < size; a++)
    for (let b = 1; a + b <= size; b++) dot(x + a, y + b, a + b === size ? "#6b5a5c" : "#2b2530");
}

/** A dusting of flour, thick in its middle and thinning out. */
function flour(dot: Dot, random: Random) {
  const [x, y] = [random.between(0, TILE - 1), random.between(0, TILE - 1)];
  const size = random.between(8, 20);
  for (let dy = -size; dy <= size; dy++)
    for (let dx = -2 * size; dx <= 2 * size; dx++) {
      const thick = 1 - Math.hypot(dx / 2, dy) / size + Math.sin(dx / 5 + dy / 3 + x) * 0.12;
      if (thick > 0 && random.frac() < thick * 1.3) dot(x + dx, y + dy, shade(FLOUR, thick, x + dx, y + dy));
    }
}

const CRUMB = [
  [0, 0],
  [1, 0],
  [0, 1],
];

/** A star cookie dropped on the floor, iced. */
function star(dot: Dot, random: Random) {
  const [x, y] = [random.between(0, TILE - 1), random.between(0, TILE - 1)];
  STAR.forEach((row, v) =>
    row.split("").forEach((c, u) => {
      if (c !== ".") dot(x + u, y + v, { k: "#2e2024", b: "#8a5f3c", h: "#a87a50", w: "#c9bcc0" }[c]!);
    }),
  );
}
const STAR = [
  "....k....",
  "...khk...",
  "kkkkhkkkk",
  "khhwwwbbk",
  ".khwhwbk.",
  ".khwwwbk.",
  "khhbkbbbk",
  "kbkk.kkbk",
  "kk.....kk",
];

/** A cat's prints in flour, over a few tiles. */
function paws(dot: Dot, random: Random) {
  let [x, y] = [random.between(0, TILE - 1), random.between(0, TILE - 1)];
  const way = random.frac() * Math.PI * 2;
  for (let step = 0; step < 11; step++) {
    x += Math.cos(way) * 11;
    y += Math.sin(way) * 11;
    const side = step % 2 ? 3 : -3;
    stamp(dot, Math.round(x - Math.sin(way) * side), Math.round(y + Math.cos(way) * side), PAW, "#8c808a");
  }
}
const PAW = [
  [0, 0],
  [1, 0],
  [0, 1],
  [1, 1],
  [-1, -2],
  [1, -3],
  [3, -1],
];
