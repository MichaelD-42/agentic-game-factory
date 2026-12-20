import Phaser from "phaser";
import { DELIVERIES } from "./chimneys";
import { joyFor } from "./gifts";
import type { Night } from "./night";
import { Drowsy } from "./drowsy";

const BAR = 51; // px: the joy bar's fill at full
export const PLATE_BOTTOM = 2 + 45; // px: the HUD plate's bottom edge on screen

/** Cocoa mugs top left, fixed to the screen, the night's crumbs under them, the joy bar and the deliveries under those. */
export class Hud {
  private readonly mugs: Phaser.GameObjects.Image[] = [];
  private readonly count: Phaser.GameObjects.Text;
  private shown = 0;
  private readonly fill: Phaser.GameObjects.Rectangle;
  private filled = 0;
  private readonly flare: Phaser.GameObjects.Rectangle; // over the joy bar as a level-up lands
  private readonly time: Phaser.GameObjects.Text;
  private readonly plate: Phaser.GameObjects.Rectangle;
  private second = -1;
  private readonly houses: Phaser.GameObjects.Text;
  private delivered = -1;
  private readonly scene: Phaser.Scene;
  readonly drowsy: Drowsy; // read by tests

  /** `mugs`: cocoa at most, so the plate fits every mug. */
  constructor(scene: Phaser.Scene, mugs: number) {
    this.scene = scene;
    this.drowsy = new Drowsy(scene);
    // A plate under the mugs and the crumbs, so they read over dark firs at the screen's edge.
    scene.add
      .rectangle(2, 2, mugs * 11 + 6, PLATE_BOTTOM - 2, 0x0b1118, 0.8)
      .setOrigin(0)
      .setStrokeStyle(1, 0x6d84a8)
      .setScrollFactor(0)
      .setDepth(1e5 - 1);
    for (let i = 0; i < mugs; i++) {
      this.mugs.push(
        scene.add
          .image(6 + i * 11, 6, "mug")
          .setOrigin(0)
          .setScrollFactor(0)
          .setDepth(1e5),
      );
    }
    scene.add.image(6, 18, "crumb").setOrigin(0).setScrollFactor(0).setDepth(1e5);
    this.count = scene.add
      .text(16, 18, "0", { fontFamily: '"Press Start 2P"', fontSize: "8px", color: "#fde68a" })
      .setScrollFactor(0)
      .setDepth(1e5);
    scene.add.rectangle(6, 29, BAR, 3, 0x232f45).setOrigin(0).setScrollFactor(0).setDepth(1e5);
    this.fill = scene.add.rectangle(6, 29, 0, 3, 0xf472b6).setOrigin(0).setScrollFactor(0).setDepth(1e5);
    this.flare = scene.add
      .rectangle(5, 28, BAR + 2, 5, 0xeef4f8)
      .setOrigin(0)
      .setScrollFactor(0)
      .setDepth(1e5)
      .setAlpha(0);
    scene.add.image(6, 35, "house").setOrigin(0).setScrollFactor(0).setDepth(1e5);
    this.houses = scene.add
      .text(17, 39, "", { fontFamily: '"Press Start 2P"', fontSize: "8px", color: "#fde68a" })
      .setOrigin(0, 0.5) // the pop grows right from the house, within the plate
      .setScrollFactor(0)
      .setDepth(1e5);
    this.plate = scene.add
      .rectangle(0, 2, 48, 13, 0x0b1118, 0.8)
      .setOrigin(0.5, 0)
      .setStrokeStyle(1, 0x6d84a8)
      .setScrollFactor(0)
      .setDepth(1e5 - 1); // so a Humbug under the clock does not blur its digits
    this.time = scene.add
      .text(0, 6, "0:00", { fontFamily: '"Press Start 2P"', fontSize: "8px", color: "#fde68a" })
      .setOrigin(0.5, 0)
      .setScrollFactor(0)
      .setDepth(1e5);
  }

  draw(n: Night, dt: number) {
    this.drowsy.draw(n, dt);
    this.crumbs(n.crumbs);
    this.clock(n.clock);
    this.deliveries(n.chimney.delivered);
    this.joy(n.joy, joyFor(n.level));
  }

  /** The night clock top centre as m:ss, rewritten and recentred only when the second changes. */
  private clock(seconds: number) {
    const second = Math.floor(seconds);
    if (second === this.second) return;
    this.second = second;
    this.time
      .setText(`${Math.floor(second / 60)}:${String(second % 60).padStart(2, "0")}`)
      .setX(Math.round(this.scene.scale.width / 2));
    this.plate.setX(this.time.x);
  }

  /** The joy bar, resized only when its width in pixels changes. */
  joy(joy: number, need: number) {
    const width = Math.round((BAR * Math.min(joy, need)) / need);
    if (width === this.filled) return;
    this.filled = width;
    this.fill.setSize(width, 3);
  }

  flash() {
    this.scene.tweens.add({ targets: this.flare, alpha: { from: 1, to: 0 }, duration: 500 });
  }

  /** The crumb count, rewritten only when it changes, so a frame builds no string. */
  private crumbs(crumbs: number) {
    if (crumbs === this.shown) return;
    this.shown = crumbs;
    this.count.setText(String(crumbs));
  }

  /** Deliveries as "1/4", rewritten only when one lands. */
  private deliveries(delivered: number) {
    if (delivered === this.delivered) return;
    if (delivered > 0)
      this.scene.tweens.add({
        targets: this.houses,
        scale: { from: 1.6, to: 1 },
        duration: 300,
        ease: "Back.easeOut",
      });
    this.delivered = delivered;
    this.houses.setText(`${delivered}/${DELIVERIES}`);
  }

  show(cocoa: number) {
    for (let i = 0; i < this.mugs.length; i++) {
      this.mugs[i].setTexture(i < cocoa ? "mug" : "mug-empty");
    }
  }
}
