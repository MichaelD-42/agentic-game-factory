import type Phaser from "phaser";

// Each dye: the felt, its weave and its lit edge. No floor or wall of the hut is green or this red, so what is made of it stands out.
const DYES = {
  green: ["#1f5a44", "#1a4e3b", "#2c7257"],
  red: ["#b5343c", "#a62d36", "#dc6a64"],
  grey: ["#4a5468", "#434c5f", "#68748c"],
};
export type Dye = keyof typeof DYES;
const GOLD = "#f0c050";
const OUT = "#10141c";

/** The texture of a piece of felt `w` by `h` px in a gold edge, baked once; `open` leaves its lower edge out, so a tab grows into the board. */
export function felt(scene: Phaser.Scene, w: number, h: number, dye: Dye, open = false) {
  const [plain, weave, lit] = DYES[dye];
  const key = `felt-${dye}-${w}-${h}-${open}`;
  if (scene.textures.exists(key)) return key;
  const texture = scene.textures.createCanvas(key, w, h)!;
  const ctx = texture.getContext();
  const box = (color: string, inset: number, corner: number) => {
    ctx.fillStyle = color;
    const low = open ? h : h - 2 * inset;
    ctx.fillRect(inset + corner, inset, w - 2 * (inset + corner), low);
    ctx.fillRect(inset, inset + corner, w - 2 * inset, open ? h : low - 2 * corner);
  };
  box(OUT, 0, 2);
  box(GOLD, 1, 1);
  box(OUT, 2, 1);
  box(plain, 3, 0);
  ctx.fillStyle = weave;
  for (let y = 4; y < h - (open ? 0 : 3); y += 2)
    for (let x = 4 + (y % 4); x < w - 3; x += 4) ctx.fillRect(x, y, 1, 1);
  ctx.fillStyle = lit;
  ctx.fillRect(3, 3, w - 6, 1);
  texture.refresh();
  return key;
}
