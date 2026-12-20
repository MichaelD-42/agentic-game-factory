import Phaser from "phaser";
import { ink } from "./atlas";
import { TILE } from "./ice";

// What every ground tile is painted with: a pixel buffer that wraps at its edges, soft shading in dithered steps, and the small things
// that lie about: tracks, cracks and frozen grass.

export type Dot = (x: number, y: number, color: string) => void;
export type Random = Phaser.Math.RandomDataGenerator;

export const WRAP = TILE - 1; // the tile is a power of two, so this folds any whole number into it

/** A tile's texture `key`, painted by `work` through a dot that wraps at its edges, over `under` if given; its pixels. */
export function tile(scene: Phaser.Scene, key: string, work: (dot: Dot) => void, under?: Uint32Array) {
  const texture = scene.textures.createCanvas(key, TILE, TILE)!;
  const image = texture.getContext().createImageData(TILE, TILE);
  const pixels = new Uint32Array(image.data.buffer);
  if (under) pixels.set(under);
  const inks = new Map<string, number>();
  work((x, y, color) => {
    let pixel = inks.get(color);
    if (pixel === undefined) inks.set(color, (pixel = ink(color)));
    pixels[(y & WRAP) * TILE + (x & WRAP)] = pixel;
  });
  texture.getContext().putImageData(image, 0, 0);
  texture.refresh();
  return pixels;
}

export const fold = (v: number) => ((v % TILE) + TILE) % TILE;

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]; // 4 by 4, so a shade fades in an even pattern
/** The tone for `t`, 0 to 1, of `tones` from dark to light, dithered where one meets the next. */
export function shade(tones: readonly string[], t: number, x: number, y: number) {
  const step = t * (tones.length - 1) + (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
  return tones[Phaser.Math.Clamp(Math.round(step), 0, tones.length - 1)];
}

const TURN = (2 * Math.PI) / TILE; // one wave a tile: whole numbers of them leave no seam
let drifts: Float32Array | undefined; // `lie` for every pixel, worked out once
/** How the snow lies at the whole pixel (x, y), 0 in a hollow to 1 on a drift's lit side. */
export function lie(x: number, y: number) {
  drifts ??= Float32Array.from({ length: TILE * TILE }, (_, i) => height(i & WRAP, Math.floor(i / TILE)));
  return drifts[(y & WRAP) * TILE + (x & WRAP)];
}

const height = (x: number, y: number) =>
  0.5 +
  0.2 * Math.sin(TURN * (2 * x + 5 * y) + 1.7 * Math.sin(TURN * 3 * x)) +
  0.17 * Math.sin(TURN * (3 * x - 7 * y) + 1.3 * Math.sin(TURN * 2 * y)) +
  0.1 * Math.sin(TURN * (9 * x + 4 * y));

/** Paints every one of `marks` beside (x, y). */
export function stamp(dot: Dot, x: number, y: number, marks: readonly number[][], color: string) {
  for (const [dx, dy] of marks) dot(x + dx, y + dy, color);
}

type Bare = (x: number, y: number) => boolean;

/** A hare's and a bird's trails over the snow, each print sunk into it; none where `bare` says so. */
export function tracks(dot: Dot, random: Random, bare: Bare) {
  for (let k = 0; k < 7; k++) trail(dot, random, bare, k % 2 ? 6 : 13, k % 2 ? BIRD : HARE);
}

function trail(dot: Dot, random: Random, bare: Bare, stride: number, print: number[][]) {
  let [x, y] = [random.between(0, TILE - 1), random.between(0, TILE - 1)];
  let way = random.frac() * Math.PI * 2;
  for (let step = random.between(9, 18); step > 0; step--) {
    way += (random.frac() - 0.5) * 0.5;
    x += Math.cos(way) * stride;
    y += Math.sin(way) * stride;
    if (!bare(Math.round(x), Math.round(y))) stamp(dot, Math.round(x), Math.round(y), print, "#34466a");
  }
}
const BIRD = [
  [0, 0],
  [-1, -1],
  [1, -1],
  [0, 1],
];
const HARE = [
  [-2, 0],
  [-2, -1],
  [2, 0],
  [2, -1],
  [0, 4],
  [1, 7],
];

/** Tufts of frozen grass that stick out of the snow. */
export function grass(dot: Dot, random: Random, bare: Bare) {
  for (let tuft = 0; tuft < 34; tuft++) {
    const x = random.between(0, TILE - 1);
    const y = random.between(0, TILE - 1);
    if (bare(x - 4, y) || bare(x + 4, y) || bare(x, y - 6)) continue;
    for (let d = -3; d <= 3; d++) dot(x + d, y + 1, "#3d5070");
    for (const [from, lean, tall] of BLADES)
      for (let h = 0; h < tall; h++)
        dot(
          x + from + Math.round((lean * h) / tall),
          y - h,
          h === tall - 1 ? "#c3d2e6" : GREENS[Math.min(h, 2)],
        );
  }
}
const GREENS = ["#48645f", "#48645f", "#6f8a86"]; // a blade from its foot up, its tip white with frost
const BLADES = [
  [-2, -2, 3],
  [-1, -1, 5],
  [0, 0, 4],
  [1, 2, 6],
  [2, 2, 3],
];

/** A crack that wanders `length` px from (x, y), forking now and then: `dark` with `light` beside it, only where `on` says. */
export function crack(
  dot: Dot,
  random: Random,
  [x, y, way, length]: [number, number, number, number],
  [dark, light]: [string, string],
  on: (x: number, y: number) => boolean,
) {
  for (let d = 0; d < length; d++) {
    if (d % 7 === 0) way += (random.frac() - 0.5) * 1.3;
    x += Math.cos(way);
    y += Math.sin(way);
    if (!on(Math.round(x), Math.round(y))) return;
    dot(Math.round(x), Math.round(y) + 1, light);
    dot(Math.round(x), Math.round(y), dark);
    if (length > 14 && random.frac() < 0.035)
      crack(dot, random, [x, y, way + (random.frac() < 0.5 ? 0.9 : -0.9), length / 2.5], [dark, light], on);
  }
}
