import type Phaser from "phaser";

const BELOW = 14; // px under his feet its middle sits, just below the ring: above his cap it sat on the roof
const WIDE = 44; // px it is wide when full: narrower, nobody saw it fill
const HIGH = 6;

/** The bar that fills under the Wichtel while he stands in a ring, what he waits for at its left end. */
export class Filling {
  private readonly bar: Phaser.GameObjects.Container;
  private readonly fill: Phaser.GameObjects.Image;

  constructor(scene: Phaser.Scene, icon: string) {
    const strip = (w: number, h: number, color: number) =>
      scene.add
        .image(-w / 2, 0, "__WHITE")
        .setOrigin(0, 0.5)
        .setDisplaySize(w, h)
        .setTint(color);
    this.fill = strip(WIDE, HIGH, 0xfde68a);
    this.bar = scene.add
      .container(0, 0, [
        strip(WIDE + 4, HIGH + 4, 0xeef4f8),
        strip(WIDE + 2, HIGH + 2, 0x10141c),
        this.fill,
        scene.add.image(-WIDE / 2 - 8, 0, icon),
      ])
      .setDepth(1e5 - 2)
      .setVisible(false);
  }

  /** `share` of it full, under his feet at (x, y); empty, it is gone. */
  draw(share: number, x: number, y: number) {
    this.bar.setVisible(share > 0).setPosition(x, y + BELOW);
    if (share > 0) this.fill.setDisplaySize(Math.ceil(share * WIDE), HIGH);
  }
}
