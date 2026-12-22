import Phaser from "phaser";

const WIDTHS = [24, 40, 60, 84, 110]; // px a cast shadow is wide: baked at each, for a scaled one leaves the pixel grid
const SHADES = 72; // drawn at once
const DARK = [22, 32, 70];

/** The soft shadows firs, houses and props cast on the ground, away from the moon: blue, thinning out in dithered steps. */
export class Shades {
  private readonly pool: Phaser.GameObjects.Image[] = [];
  private used = 0;

  constructor(scene: Phaser.Scene) {
    for (const width of WIDTHS) if (!scene.textures.exists(`shade-${width}`)) bake(scene, width);
    for (let k = 0; k < SHADES; k++)
      this.pool.push(
        scene.add
          .image(0, 0, `shade-${WIDTHS[0]}`)
          .setOrigin(0.36, 0.42)
          .setDepth(-1e5 - 2)
          .setVisible(false),
      );
  }

  begin() {
    this.used = 0;
  }

  /** Whatever stands `width` px wide at (x, y) casts one. */
  cast(x: number, y: number, width: number) {
    if (this.used === SHADES) return;
    let k = 0;
    while (k < WIDTHS.length - 1 && WIDTHS[k] < width * 1.05) k++;
    this.pool[this.used++].setTexture(`shade-${WIDTHS[k]}`).setPosition(x, y).setVisible(true);
  }

  done() {
    for (let k = this.used; k < SHADES; k++) this.pool[k].setVisible(false);
  }
}

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
function bake(scene: Phaser.Scene, width: number) {
  const height = Math.round(width * 0.36);
  const texture = scene.textures.createCanvas(`shade-${width}`, width, height)!;
  const ctx = texture.getContext();
  const image = ctx.createImageData(width, height);
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      const near = 1 - Math.hypot((x + 0.5) / width - 0.5, (y + 0.5) / height - 0.5) * 2;
      const step = Math.floor(near * 5 + BAYER[(y & 3) * 4 + (x & 3)] / 16);
      if (step > 0) image.data.set([...DARK, Math.min(3, step) * 40], (y * width + x) * 4);
    }
  ctx.putImageData(image, 0, 0);
  texture.refresh();
}
