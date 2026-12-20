import Phaser from "phaser";
import { PLATE_TOP } from "./boss";
import { PLATE_BOTTOM } from "./hud";

const DISC = 13; // px: the badge's radius
const HEAD = 19; // px from the badge's middle to its head's
export const ROUND = HEAD + 6; // px from the badge's middle to its head's tip, with a px to spare
const FOOT = PLATE_TOP + ROUND; // px its middle keeps from the bottom: the boss's name and bar sit there
const NUDGE = 4; // px the badge bobs towards its goal
const NUDGE_RATE = 6; // rad a second

/** What the badge shows: the sleigh's present, the house to bring it to, or the grumpy boss. */
export type Icon = "gift" | "house" | "boss";

/** px above a goal's foot its marker bobs: over the sleigh, over the hut's chimney, and none on the boss. */
export const OVER: Record<Icon, number> = { gift: 20, house: 46, boss: 0 };

/** Shows the way to a goal: outside the view, a badge at the screen's edge with the goal's icon and a head pointing there, in
 * eight steps so the pixels stay square; in view, a marker bobbing over it. */
export class Arrow {
  readonly image: Phaser.GameObjects.Image; // the badge's head
  readonly disc: Phaser.GameObjects.Arc;
  private readonly icon: Phaser.GameObjects.Image;
  private readonly marker: Phaser.GameObjects.Image;
  private readonly scene: Phaser.Scene;

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
    this.disc = scene.add.circle(0, 0, DISC, 0x0b1118).setStrokeStyle(2, 0xfde68a);
    this.image = scene.add.image(0, 0, "arrow");
    this.icon = scene.add.image(0, 0, "badge-gift");
    for (const part of [this.disc, this.image, this.icon]) part.setScrollFactor(0).setDepth(1e5);
    this.marker = scene.add
      .image(0, 0, "marker")
      .setOrigin(0.5, 1)
      .setDepth(1e5 - 2); // over every fir
    this.hide();
  }

  hide() {
    this.show(false);
    this.marker.setVisible(false);
  }

  /** (x, y) is the goal's foot, `half` its half width and `up` its half height; the marker's tip bobs OVER px above its foot. */
  point(x: number, y: number, half: number, up: number, icon: Icon) {
    const over = OVER[icon];
    const cam = this.scene.cameras.main;
    const sx = x - cam.scrollX;
    const sy = y - up - cam.scrollY;
    const off = sx < -half || sx > cam.width + half || sy < -up || sy > cam.height + up;
    const bob = (NUDGE * (Math.sin((this.scene.time.now / 1000) * NUDGE_RATE) + 1)) / 2;
    this.show(off);
    this.marker.setVisible(!off && over > 0).setPosition(Math.round(x), Math.round(y - over - bob));
    if (!off) return;
    const dx = sx - cam.width / 2;
    const dy = sy - cam.height / 2;
    const top = PLATE_BOTTOM + ROUND; // the HUD owns the band above: the badge clears the mugs and the clock
    const t = Math.min(
      (cam.width / 2 - ROUND) / Math.abs(dx),
      (dy < 0 ? cam.height / 2 - top : cam.height / 2 - FOOT) / Math.abs(dy),
    );
    const k = t * (1 - bob / Math.hypot(dx * t, dy * t)); // bobbing inwards keeps its head on the screen
    this.place(
      Math.round(cam.width / 2 + dx * k),
      Math.round(cam.height / 2 + dy * k),
      Math.atan2(dy, dx),
      icon,
    );
  }

  private show(on: boolean) {
    this.disc.setVisible(on);
    this.image.setVisible(on);
    this.icon.setVisible(on);
  }

  /** The badge at (x, y) on the screen, its head turned to the nearest eighth of `angle`. */
  private place(x: number, y: number, angle: number, icon: Icon) {
    const k = Math.round(angle / (Math.PI / 4)) & 7; // eighths of a turn, clockwise from right
    const danger = icon === "boss";
    this.disc.setPosition(x, y).setStrokeStyle(2, danger ? 0xff5a4a : 0xfde68a);
    this.icon.setTexture(ICONS[icon]).setPosition(x, y);
    this.image
      .setTexture(k % 2 === 0 ? "arrow" : "arrow-diag")
      .setAngle((k - (k % 2)) * 45)
      .setTint(danger ? 0xff5a4a : 0xffffff)
      .setPosition(
        Math.round(x + Math.cos((k * Math.PI) / 4) * HEAD),
        Math.round(y + Math.sin((k * Math.PI) / 4) * HEAD),
      );
  }
}

const ICONS: Record<Icon, string> = { gift: "badge-gift", house: "badge-house", boss: "badge-boss" };
