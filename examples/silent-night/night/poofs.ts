import type Phaser from "phaser";

const LASTS = 0.36; // s a cloud swells and is gone
const FRAMES = 4;

/** Clouds of snow where something lands or runs: images made once, each shown for four painted frames. */
export class Poofs {
  private readonly clouds: Phaser.GameObjects.Image[];
  private readonly from: Float64Array; // s: when each rose, by the drawing's clock
  private next = 0;

  constructor(scene: Phaser.Scene, most: number) {
    this.clouds = Array.from({ length: most }, () => scene.add.image(0, 0, "poof-0").setVisible(false));
    this.from = new Float64Array(most).fill(-LASTS);
  }

  /** A cloud at (x, y) on the snow, under what stands before it. */
  rise(x: number, y: number, time: number, top: number) {
    const k = this.next;
    this.next = (k + 1) % this.clouds.length;
    this.from[k] = time;
    this.clouds[k].setPosition(Math.round(x), Math.round(y)).setDepth(y - top + 1);
  }

  draw(time: number) {
    for (let k = 0; k < this.clouds.length; k++) {
      const t = (time - this.from[k]) / LASTS;
      const cloud = this.clouds[k].setVisible(t >= 0 && t < 1);
      if (cloud.visible) cloud.setTexture(`poof-${Math.floor(t * FRAMES)}`).setAlpha(1 - t * t * 0.6);
    }
  }
}
