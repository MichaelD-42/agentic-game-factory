import type Phaser from "phaser";

// What is read lies on paper, dark ink on light: a wish list's notes, a parchment, a speech bubble.
export const INK = "#33221a";
export const RED_INK = "#9c2420";
export const FAINT = "#7c6a58"; // out of reach

/** Each paper's colour, its shade and its light. */
const SHEETS = {
  yellow: ["#fbe48e", "#e0bf5c", "#fff3bd"],
  pink: ["#fac4ce", "#dd97a6", "#ffe2e6"],
  mint: ["#c6e8bc", "#95c48c", "#e2f7da"],
  sky: ["#c2def6", "#8fb4d8", "#e0f0fe"],
  peach: ["#fbd3a4", "#dea56c", "#ffe8cc"],
  parchment: ["#efd9a8", "#c99d5c", "#f9ebc8"],
  star: ["#e8d0f6", "#b88fd4", "#f7e8ff"], // an evolution's
  speech: ["#f6f9fc", "#c3d0e0", "#ffffff"],
};
export type Sheet = keyof typeof SHEETS;
export const NOTES: Sheet[] = ["yellow", "pink", "mint", "sky", "peach"];
const OUTLINE = "#10141c";
const PIN = 3; // px a note's pin stands out over its top edge
const FOLD = 5; // px a note's lower right corner is turned up

type Box = (color: string, x: number, y: number, w: number, h: number) => void;

/** A sheet with its corners cut `cut` px deep, in steps. */
function rounded(box: Box, [w, h]: [number, number], [color, shade, light]: string[], cut: number) {
  for (let y = -1; y <= h; y++) {
    const edge = Math.min(y + 1, h - y);
    const inset = Math.max(0, cut - edge);
    box(OUTLINE, inset - 1, y, w + 2 - 2 * inset, 1);
  }
  for (let y = 0; y < h; y++) {
    const inset = Math.max(0, cut - 1 - Math.min(y, h - 1 - y));
    box(y === 0 ? light : y >= h - 2 ? shade : color, inset, y, w - 2 * inset, 1);
  }
}

/** A wish-list note: a pin in its upper left corner, the lower right one turned up. */
function note(box: Box, [w, h]: [number, number], tones: string[]) {
  const [, shade, light] = tones;
  rounded(box, [w, h], tones, 0);
  box(light, 0, 0, 1, h);
  for (let k = 0; k < FOLD; k++) {
    box(OUTLINE, w - k, h - FOLD + k, k + 1, 1);
    box(light, w - FOLD, h - FOLD + k, FOLD - k - 1, 1);
    box(shade, w - FOLD, h - FOLD + k, 1, 1);
  }
  const x = 9;
  box(OUTLINE, x - 3, -PIN, 6, 6);
  box("#c8423b", x - 2, 1 - PIN, 4, 4);
  box("#ff9a8a", x - 1, 1 - PIN, 1, 1);
}

/** A parchment, its edges worn and its ends rolled. */
function parchment(box: Box, [w, h]: [number, number], tones: string[]) {
  const [, shade, light] = tones;
  rounded(box, [w, h], tones, 1);
  for (let x = 2; x < w - 4; x += 5) if ((x * 7) % 3) box(shade, x, (x * 5) % 2 ? 0 : h - 3, 3, 1);
  for (const x of [0, w - 4]) {
    box(shade, x, 0, 4, h);
    box(light, x + 1, 1, 1, h - 2);
    box(OUTLINE, x === 0 ? 4 : x - 1, 2, 1, h - 4);
  }
}

/** `image` as that sheet of paper `w` by `h` px, baked once, placed by the paper's top edge's middle. */
export function print(image: Phaser.GameObjects.Image, w: number, h: number, sheet: Sheet) {
  const [wide, high] = [Math.round(w), Math.round(h)];
  const key = `paper-${sheet}-${wide}-${high}`;
  const { textures } = image.scene;
  if (!textures.exists(key)) {
    const texture = textures.createCanvas(key, wide + 2, high + PIN + 1)!;
    const ctx = texture.getContext();
    const box: Box = (color, x, y, dx, dy) => {
      ctx.fillStyle = color;
      ctx.fillRect(x + 1, y + PIN, dx, dy);
    };
    const size: [number, number] = [wide, high];
    if (sheet === "speech") rounded(box, size, SHEETS.speech, 4);
    else if (sheet === "parchment" || sheet === "star") parchment(box, size, SHEETS[sheet]);
    else note(box, size, SHEETS[sheet]);
    texture.refresh();
  }
  image.setTexture(key);
  return image.setOrigin(0.5, PIN / image.height);
}

export const paper = (scene: Phaser.Scene, w: number, h: number, sheet: Sheet) =>
  print(scene.add.image(0, 0, "__DEFAULT"), w, h, sheet);
