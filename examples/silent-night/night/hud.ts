import Phaser from "phaser";
import { COCOA } from "./night";

/** Cocoa mugs top left, fixed to the screen. */
export class Hud {
  private readonly mugs: Phaser.GameObjects.Image[] = [];

  constructor(scene: Phaser.Scene) {
    // A plate under the mugs, so they read over dark firs at the screen's edge.
    scene.add
      .rectangle(2, 2, COCOA * 11 + 6, 15, 0x0b1118, 0.8)
      .setOrigin(0)
      .setStrokeStyle(1, 0x6d84a8)
      .setScrollFactor(0)
      .setDepth(1e5 - 1);
    for (let i = 0; i < COCOA; i++) {
      this.mugs.push(
        scene.add
          .image(6 + i * 11, 6, "mug")
          .setOrigin(0)
          .setScrollFactor(0)
          .setDepth(1e5),
      );
    }
  }

  show(cocoa: number) {
    for (let i = 0; i < this.mugs.length; i++) {
      this.mugs[i].setTexture(i < cocoa ? "mug" : "mug-empty");
    }
  }
}
