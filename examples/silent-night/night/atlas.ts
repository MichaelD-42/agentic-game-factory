import type Phaser from "phaser";
import { PALETTE } from "./palette";
import at from "./sheet.json";
import painted from "./sheet.webp";

const WIDE = 2048; // px across the one texture all sprites share
const GAP = 1; // px between two, so none shows its neighbour's edge

/** `#rrggbb` as a pixel of ImageData read as 32 bits. */
export const ink = (color: string) => {
  const rgb = parseInt(color.slice(1), 16);
  return (0xff000000 | ((rgb & 0xff) << 16) | (rgb & 0xff00) | (rgb >> 16)) >>> 0;
};

const PAINTED = "painted";
/** The painted figures, trees and houses: `paint/night.ts` draws them. */
export function loadPainted(scene: Phaser.Scene) {
  if (!scene.textures.exists("sprites")) scene.load.image(PAINTED, painted);
}

/** Draws every sprite, `[texture key, rows]`, into one texture, the painted sheet under them, and gives each its own key on it: a frame drew from hundreds of small
 * textures, and each change of texture costs. */
export function pack(scene: Phaser.Scene, sprites: [string, string[]][]) {
  const shelf = { x: 0, y: 0, tall: 0 };
  const placed = [...sprites]
    .sort(([, a], [, b]) => b.length - a.length)
    .map(([key, rows]) => {
      const width = rows[0].length;
      if (shelf.x + width > WIDE) [shelf.x, shelf.y, shelf.tall] = [0, shelf.y + shelf.tall + GAP, 0];
      const at = { key, rows, width, x: shelf.x, y: shelf.y };
      shelf.x += width + GAP;
      shelf.tall = Math.max(shelf.tall, rows.length);
      return at;
    });
  const under = shelf.y + shelf.tall + GAP;
  const paint = scene.textures.get(PAINTED).getSourceImage() as HTMLImageElement;
  const tall = under + paint.height;
  const sheet = scene.textures.createCanvas("sprites", WIDE, tall)!;
  const image = sheet.getContext().createImageData(WIDE, tall);
  const pixels = new Uint32Array(image.data.buffer);
  const inks = new Map(Object.entries(PALETTE).map(([char, color]) => [char, ink(color)]));
  for (const { rows, x, y } of placed)
    rows.forEach((row, dy) => {
      for (let dx = 0; dx < row.length; dx++) pixels[(y + dy) * WIDE + x + dx] = inks.get(row[dx]) ?? 0;
    });
  sheet.getContext().putImageData(image, 0, 0);
  sheet.getContext().drawImage(paint, 0, under);
  sheet.refresh();
  const source = (sheet.source[0].glTexture ?? sheet.canvas) as unknown as HTMLCanvasElement; // the uploaded one, shared; a canvas where there is no WebGL
  const name = (key: string, x: number, y: number, w: number, h: number) =>
    scene.textures.create(key, source, WIDE, tall)!.add("__BASE", 0, x, y, w, h);
  // Where `antialias` is off, Phaser 4.3.0 sets each new texture's filter, which uploads the whole shared sheet again: 2,000 times, 31 s of
  // a 32 s start without a GPU, its processor slowed fourfold (2026-12-22). The sheet above has its filter already.
  const { antialias } = scene.game.config;
  Object.assign(scene.game.config, { antialias: true });
  for (const { key, rows, width, x, y } of placed) name(key, x, y, width, rows.length);
  for (const [key, [x, y, w, h]] of Object.entries(at)) name(key, x, under + y, w, h);
  Object.assign(scene.game.config, { antialias });
}
