import Phaser from "phaser";
import { PLATE_TOP } from "./boss";
import { PLATE_BOTTOM } from "./hud";

const EDGE = 20; // px the arrow keeps from the screen's edge
const FOOT = PLATE_TOP + 11; // px it keeps from the bottom: the General's name and bar sit there
const NUDGE = 2; // px the arrow bobs towards its goal
const NUDGE_RATE = 6; // rad a second

/** An arrow at the screen's edge towards a goal outside the view, in eight steps so the pixels stay square. */
export class Arrow {
  readonly image: Phaser.GameObjects.Image;
  private readonly scene: Phaser.Scene;

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
    this.image = scene.add.image(0, 0, "arrow").setScrollFactor(0).setDepth(1e5).setVisible(false);
  }

  hide() {
    this.image.setVisible(false);
  }

  /** (x, y) is the goal's foot, `half` its half width and `up` its half height; red for `danger`. No arrow while any of it is in view. */
  point(x: number, y: number, half: number, up: number, danger = false) {
    const cam = this.scene.cameras.main;
    const sx = x - cam.scrollX;
    const sy = y - up - cam.scrollY;
    const off = sx < -half || sx > cam.width + half || sy < -up || sy > cam.height + up;
    this.image.setVisible(off).setTint(danger ? 0xff5a4a : 0xffffff);
    if (!off) return;
    const dx = sx - cam.width / 2;
    const dy = sy - cam.height / 2;
    const top = PLATE_BOTTOM + EDGE / 2; // the HUD owns the band above: the arrow clears the mugs and the clock
    const t = Math.min(
      (cam.width / 2 - EDGE) / Math.abs(dx),
      (dy < 0 ? cam.height / 2 - top : cam.height / 2 - FOOT) / Math.abs(dy),
    );
    const nudge =
      (NUDGE * (Math.sin((this.scene.time.now / 1000) * NUDGE_RATE) + 1)) / 2 / Math.hypot(dx, dy);
    const k = Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) & 7; // eighths of a turn, clockwise from right
    this.image
      .setTexture(k % 2 === 0 ? "arrow" : "arrow-diag")
      .setAngle((k - (k % 2)) * 45)
      .setPosition(
        Math.round(cam.width / 2 + dx * (t + nudge)),
        Math.round(cam.height / 2 + dy * (t + nudge)),
      );
  }
}
