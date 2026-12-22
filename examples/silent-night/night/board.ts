import type Phaser from "phaser";

// Each wood: its three planks, the seams and grain, and its lit edge.
const WOODS = {
  plain: ["#6b4a2c", "#64432a", "#5a3a24", "#3f2818", "#a87850"],
  dark: ["#46301f", "#412c1d", "#3a271a", "#28190f", "#6b4a2c"],
  red: ["#8a3630", "#82322d", "#782d29", "#521d1c", "#d0705a"],
};
export type Wood = keyof typeof WOODS;
const PLANK = 12; // px a plank is high
const CAP = 3; // px the snow on its upper edge needs above it

/** The texture of a carved board `w` by `h` px, baked once: lit along its top, grained, nailed, snow lying on its upper edge. */
function bake(scene: Phaser.Scene, w: number, h: number, wood: Wood) {
  const key = `board-${wood}-${w}-${h}`;
  if (scene.textures.exists(key)) return key;
  const texture = scene.textures.createCanvas(key, w + 2, h + CAP + 2)!;
  const ctx = texture.getContext();
  const box = (color: string, x: number, y: number, wide: number, high: number) => {
    ctx.fillStyle = color;
    ctx.fillRect(x + 1, y + CAP, wide, high);
  };
  const [a, b, c, seam, lit] = WOODS[wood];
  box("#10141c", -1, -1, w + 2, h + 3);
  for (let y = 0; y < h; y += PLANK) box([a, b, c][(y / PLANK) % 3], 0, y, w, Math.min(PLANK, h - y));
  for (let k = 0; k < (w * h) / 130; k++)
    box(seam, (k * 29) % (w - 9), 3 + ((k * 17) % (h - 5)), 4 + (k % 5), 1);
  for (let y = PLANK; y < h - 3; y += PLANK) box(seam, 0, y, w, 1);
  box(seam, w - 1, 0, 1, h);
  box(seam, 0, h - 1, w, 1);
  box(lit, 0, 0, w, 1);
  box(lit, 0, 0, 1, h);
  for (const x of [3, w - 5]) for (const y of [5, h - 5]) box("#1c100b", x, y, 2, 2);
  for (let x = 0; x < w; x++) {
    const deep = Math.max(1, 2 + Math.round(1.4 * Math.sin(x / 5 + w) + Math.sin(x / 2.3)));
    box("#eef4f8", x, -2, 1, deep);
    box("#a9bcd6", x, deep - 2, 1, 1);
  }
  texture.refresh();
  return key;
}

/** A carved wooden board, placed by its wood's top edge's middle. */
export function board(scene: Phaser.Scene, w: number, h: number, wood: Wood = "plain") {
  return carve(scene.add.image(0, 0, "__DEFAULT"), w, h, wood);
}

/** `image` as a board of that size and wood. */
export function carve(image: Phaser.GameObjects.Image, w: number, h: number, wood: Wood = "plain") {
  image.setTexture(bake(image.scene, Math.round(w), Math.round(h), wood));
  return image.setOrigin(0.5, CAP / image.height);
}
