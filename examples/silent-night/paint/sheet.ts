import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { Layer, SHADE, view } from "./brush";
import { EFFECTS } from "./effects";
import { PICTURES } from "./night";

const [W, H, FOOT] = [180, 140, 128]; // the canvas each picture is painted on, and the row its feet stand on
const WIDE = 1024; // px across the sheet
type Cut = { w: number; h: number; px: Uint32Array };

const rgba = (p: number) =>
  p === SHADE ? 0x66321a10 : p < 0 ? 0 : (0xff000000 | ((p & 255) << 16) | (p & 0xff00) | (p >> 16)) >>> 0;

/** The painted box, as wide to the left of the feet as to the right, so a picture's middle is where it stands; all end on the same
 * row under the feet, so what lies over another fits it, but for a `tight` one, which ends where its paint does. */
function cut(l: Layer, tight: boolean): Cut {
  let [half, top, low] = [0, H, 0];
  l.px.forEach((p, i) => {
    if (p < 0) return;
    const [x, y] = [i % W, Math.floor(i / W)];
    half = Math.max(half, W / 2 - x, x + 1 - W / 2);
    top = Math.min(top, y);
    low = Math.max(low, y + 1);
  });
  const [w, h] = [2 * half, (tight ? low : FOOT + 2) - top];
  const px = new Uint32Array(w * h);
  for (let i = 0; i < px.length; i++) px[i] = rgba(l.at((i % w) + W / 2 - half, Math.floor(i / w) + top));
  return { w, h, px };
}

/** Paints the night's sheet through `save` and writes where each picture lies on it, `[x, y, w, h]` by texture key; pictures that
 * look the same share a place. */
export function sheet(save: (pixels: Uint32Array, w: number, h: number) => void) {
  const cuts = new Map<string, { cut: Cut; keys: string[] }>();
  const effects = new Set(EFFECTS);
  for (const picture of [...PICTURES, ...EFFECTS]) {
    const [key, paint, z = 1] = picture;
    Object.assign(view, { w: W, h: H, z, ox: W / 2 / z, oy: FOOT / z, seed: 7 });
    const l = new Layer();
    paint(l);
    const piece = cut(l, effects.has(picture));
    const same = `${piece.w}:${piece.px.join()}`;
    const known = cuts.get(same);
    if (known) known.keys.push(key);
    else cuts.set(same, { cut: piece, keys: [key] });
  }
  const at: Record<string, number[]> = {};
  let [x, y, tall] = [0, 0, 0];
  const placed = [...cuts.values()]
    .sort((a, b) => b.cut.h - a.cut.h)
    .map(({ cut: c, keys }) => {
      if (x + c.w > WIDE) [x, y, tall] = [0, y + tall + 1, 0];
      const place = { c, x, y };
      for (const key of keys) at[key] = [x, y, c.w, c.h];
      x += c.w + 1;
      tall = Math.max(tall, c.h);
      return place;
    });
  const pixels = new Uint32Array(WIDE * (y + tall));
  for (const { c, x: left, y: top } of placed)
    for (let row = 0; row < c.h; row++)
      pixels.set(c.px.subarray(row * c.w, (row + 1) * c.w), (top + row) * WIDE + left);
  save(pixels, WIDE, y + tall);
  writeFileSync(join(import.meta.dirname, "../night/sheet.json"), `${JSON.stringify(at)}\n`);
  console.log(
    "night/sheet",
    WIDE,
    y + tall,
    `${PICTURES.length + EFFECTS.length} pictures, ${placed.length} drawn`,
  );
}
