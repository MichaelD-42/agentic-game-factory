import Phaser from "phaser";
import { TILE, onIce } from "./ice";

// Moonlit snow, seamless: night-blue base, curved drifts lit on top and shaded below,
// and sparkles, from a seeded generator so every load looks the same. Pixels wrap at the edges.
// The village's has two trodden lanes across it, packed flat, a lit bank on one side and sled ruts; the lake's its ice;
// the castle's is a floor of frosted flagstones with the lake's ice on it.
export function snow(
  scene: Phaser.Scene,
  key = "snow",
  ground: "woods" | "village" | "lake" | "castle" = "woods",
) {
  const size = TILE;
  const texture = scene.textures.createCanvas(key, size, size)!;
  const ctx = texture.getContext();
  ctx.fillStyle = "#4a5f80";
  ctx.fillRect(0, 0, size, size);
  const random = new Phaser.Math.RandomDataGenerator(["snow"]);
  const dot = (x: number, y: number, color: string) => {
    ctx.fillStyle = color;
    ctx.fillRect((x + size) % size, (y + size) % size, 1, 1);
  };
  if (ground === "castle") flags(dot, size);
  for (let i = 0; i < (ground === "castle" ? 0 : 190); i++) {
    const x = random.between(0, size - 1);
    const y = random.between(0, size - 1);
    const length = random.between(10, 30);
    const height = random.between(1, 3);
    for (let d = 0; d < length; d++) {
      const lift = Math.round(Math.sin((Math.PI * d) / length) * height);
      dot(x + d, y - lift, "#6d84a8");
      dot(x + d, y - lift + 1, "#3d5070");
    }
  }
  if (ground === "village") lane(dot, size);
  if (ground === "lake" || ground === "castle") frozen(dot, size);
  for (let i = 0; i < 960; i++) {
    dot(random.between(0, size - 1), random.between(0, size - 1), i % 3 ? "#8ea3c4" : "#eef4f8");
  }
  texture.refresh();
}

export const LANE = 24; // px across a village lane
export const LANES = [200, 320]; // px into the tile where the lane across and the lane down run

/** A lane across the tile and one down it, the bank lit on one side and shaded on the other, with two sled ruts. */
function lane(dot: (x: number, y: number, color: string) => void, size: number) {
  const [across, down] = LANES;
  for (let along = 0; along < size; along++) {
    for (let d = 0; d < LANE; d++) {
      const color =
        d === 0 ? "#6d84a8" : d === LANE - 1 ? "#3d5070" : d === 8 || d === 15 ? "#4f6587" : "#566c8f";
      dot(along, across + d, color);
      dot(down + d, along, color);
    }
  }
}

const FLAG = 64; // px: a flagstone's width; the tile holds a whole number of them, so its repeat shows no seam
const ROW = 32; // px: a row of them
/** The castle's floor: rows of flagstones, each row half a stone along from the last, a lit edge below each joint. */
function flags(dot: (x: number, y: number, color: string) => void, size: number) {
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      const along = (x + (Math.floor(y / ROW) % 2) * (FLAG / 2)) % FLAG;
      if (y % ROW === 0 || along === 0) dot(x, y, "#26324a");
      else if (y % ROW === 1 || along === 1) dot(x, y, "#6d84a8");
      else if ((x * 5 + y * 3) % 17 === 0) dot(x, y, "#566c8f"); // frost on the stone
    }
}

/** The lake's ice where `onIce` says, pale and streaked so a shadow reads on it, inside a bank of snow lit along its top. */
function frozen(dot: (x: number, y: number, color: string) => void, size: number) {
  const mask = new Uint8Array(size * size); // onIce once a pixel: the bank looks at each one's neighbours
  for (let i = 0; i < size * size; i++) mask[i] = onIce(i % size, Math.floor(i / size)) ? 1 : 0;
  const at = (x: number, y: number) => mask[((y + size) % size) * size + ((x + size) % size)];
  for (let i = 0; i < size * size; i++) {
    const x = i % size;
    const y = Math.floor(i / size);
    if (at(x, y)) dot(x, y, sheen(x, y));
    else if (at(x, y + 1) || at(x, y + 2)) dot(x, y, "#eef4f8");
    else if (at(x, y - 1) || at(x - 1, y) || at(x + 1, y) || at(x, y + 3)) dot(x, y, "#3d5070");
  }
}

/** The ice's colour at (x, y): pale, with lighter diagonal streaks and a glint here and there. */
function sheen(x: number, y: number) {
  if ((x + 2 * y) % 31 < 2) return "#a9bcd6";
  return (x * 7 + y * 13) % 89 === 0 ? "#eef4f8" : "#8ea3c4";
}

// The warm light a lit hut throws on the snow: two flat ellipses with dithered rims, as the art has no soft gradients.
export function glow(scene: Phaser.Scene) {
  const texture = scene.textures.createCanvas("glow", 96, 48)!;
  const ctx = texture.getContext();
  ctx.fillStyle = "rgba(255, 130, 0, 0.3)";
  const rims = [47, 41, 30, 24]; // px: each ellipse's dithered rim, then its solid middle
  for (let i = 0; i < 96 * 48; i++) {
    const x = i % 96;
    const y = Math.floor(i / 96);
    const r = Math.hypot(x - 47.5, (y - 23.5) * 2);
    const solid = rims.filter((rim, k) => r < rim && (k % 2 === 1 || (x + y) % 2 === 0)).length;
    for (let k = 0; k < Math.ceil(solid / 2); k++) ctx.fillRect(x, y, 1, 1);
  }
  texture.refresh();
}

// Falling snow, seamless: mostly single pixels, a few of two, so near flakes read as nearer.
export function flakes(scene: Phaser.Scene) {
  const size = 256;
  const texture = scene.textures.createCanvas("flakes", size, size)!;
  const ctx = texture.getContext();
  const random = new Phaser.Math.RandomDataGenerator(["flakes"]);
  ctx.fillStyle = "#eef4f8";
  for (let i = 0; i < 60; i++) {
    const flake = i % 4 === 0 ? 2 : 1;
    ctx.fillRect(random.between(0, size - 2), random.between(0, size - 2), flake, flake);
  }
  texture.refresh();
}
