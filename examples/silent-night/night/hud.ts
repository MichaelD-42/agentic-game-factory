import Phaser from "phaser";
import { COCOA } from "./night";

const BAR = 51; // px: the joy bar's fill at full

/** Cocoa mugs top left, fixed to the screen, the night's crumbs under them and the joy bar under those. */
export class Hud {
  private readonly mugs: Phaser.GameObjects.Image[] = [];
  private readonly count: Phaser.GameObjects.Text;
  private shown = 0;
  private readonly fill: Phaser.GameObjects.Rectangle;
  private filled = 0;
  private readonly time: Phaser.GameObjects.Text;
  private second = -1;
  private readonly scene: Phaser.Scene;

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
    // A plate under the mugs and the crumbs, so they read over dark firs at the screen's edge.
    scene.add
      .rectangle(2, 2, COCOA * 11 + 6, 34, 0x0b1118, 0.8)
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
    scene.add.image(6, 18, "heap").setOrigin(0).setScrollFactor(0).setDepth(1e5);
    this.count = scene.add
      .text(16, 18, "0", { fontFamily: '"Press Start 2P"', fontSize: "8px", color: "#fde68a" })
      .setScrollFactor(0)
      .setDepth(1e5);
    scene.add.rectangle(6, 29, BAR, 3, 0x232f45).setOrigin(0).setScrollFactor(0).setDepth(1e5);
    this.fill = scene.add.rectangle(6, 29, 0, 3, 0xf472b6).setOrigin(0).setScrollFactor(0).setDepth(1e5);
    this.time = scene.add
      .text(0, 6, "0:00", { fontFamily: '"Press Start 2P"', fontSize: "8px", color: "#fde68a" })
      .setOrigin(0.5, 0)
      .setScrollFactor(0)
      .setDepth(1e5);
  }

  /** The night clock top centre as m:ss, rewritten and recentred only when the second changes. */
  clock(seconds: number) {
    const second = Math.floor(seconds);
    if (second === this.second) return;
    this.second = second;
    this.time
      .setText(`${Math.floor(second / 60)}:${String(second % 60).padStart(2, "0")}`)
      .setX(Math.round(this.scene.scale.width / 2));
  }

  /** The joy bar, resized only when its width in pixels changes. */
  joy(joy: number, need: number) {
    const width = Math.round((BAR * Math.min(joy, need)) / need);
    if (width === this.filled) return;
    this.filled = width;
    this.fill.setSize(width, 3);
  }

  /** The crumb count, rewritten only when it changes, so a frame builds no string. */
  crumbs(crumbs: number) {
    if (crumbs === this.shown) return;
    this.shown = crumbs;
    this.count.setText(String(crumbs));
  }

  show(cocoa: number) {
    for (let i = 0; i < this.mugs.length; i++) {
      this.mugs[i].setTexture(i < cocoa ? "mug" : "mug-empty");
    }
  }
}
