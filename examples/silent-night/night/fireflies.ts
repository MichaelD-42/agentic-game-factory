import Phaser from "phaser";

const MOST = 16; // in a view and a little round it
const SPACE = 90; // px outside the view one still flies, so none pops in at the edge
const GLOWS = [0xb8ff9a, 0x8cf0e0, 0xd8b8ff]; // never yellow: that is loot
const ROAM = 26; // px each way from its spot
const LAYER = 1e5 - 21; // over the firs, under the falling snow

/** The enchanted forest's fireflies: each wanders round a spot that stays where it is in the snow, and glows on and off. */
export class Fireflies {
  readonly lights: Phaser.GameObjects.Image[]; // read by tests

  constructor(scene: Phaser.Scene) {
    this.lights = Array.from({ length: MOST }, (_, k) =>
      scene.add
        .image(0, 0, "glint")
        .setTint(GLOWS[k % GLOWS.length])
        .setBlendMode(Phaser.BlendModes.ADD)
        .setDepth(LAYER),
    );
  }

  draw({ scrollX, scrollY, width, height }: Phaser.Cameras.Scene2D.Camera, time: number) {
    const [across, down] = [width + 2 * SPACE, height + 2 * SPACE];
    for (let k = 0; k < MOST; k++) {
      const x = k * 397 + Math.sin(time * 0.7 + k * 2.4) * ROAM; // spread out by whole numbers with no common step
      const y = k * 211 + Math.sin(time * 0.9 + k * 1.7) * ROAM;
      this.lights[k]
        .setPosition(
          Math.round(scrollX - SPACE + Phaser.Math.Wrap(x - scrollX, 0, across)),
          Math.round(scrollY - SPACE + Phaser.Math.Wrap(y - scrollY, 0, down)),
        )
        .setAlpha(Math.max(0, Math.sin(time * 1.6 + k * 2.1)));
    }
  }
}
