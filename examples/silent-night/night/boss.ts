import Phaser from "phaser";
import type { Night } from "./night";

const BAR = 80; // px: the General's grump bar at full, top centre under the clock
const BAR_Y = 22; // px from the top of the screen
const MARK_Y = 36; // px above his feet the telegraph's "!" floats, over his hat
const STARS = 2; // glints circling his hat while he stands dizzy
const ORBIT = 9; // px out from the middle of his hat they circle
const SPIN = 4; // radians a second they circle

/** What only the General has: his named grump bar in the HUD, a "!" before every charge, stars while he stands open. */
export class Boss {
  private readonly plate: Phaser.GameObjects.Rectangle; // under his name and bar, or they fuse with snowy firs
  private readonly track: Phaser.GameObjects.Rectangle;
  private readonly fill: Phaser.GameObjects.Rectangle;
  private readonly name: Phaser.GameObjects.Text;
  private readonly mark: Phaser.GameObjects.Text;
  private readonly stars: Phaser.GameObjects.Image[] = [];
  private readonly scene: Phaser.Scene;
  private filled = -1; // px of the fill last drawn: a Rectangle resize allocates

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
    this.plate = scene.add
      .rectangle(0, BAR_Y - 4, 120, 19, 0x0b1118, 0.8)
      .setOrigin(0.5, 0)
      .setStrokeStyle(1, 0x6d84a8)
      .setScrollFactor(0)
      .setDepth(1e5 - 1);
    this.track = scene.add
      .rectangle(0, BAR_Y, BAR + 2, 5, 0x10141c)
      .setScrollFactor(0)
      .setDepth(1e5);
    this.fill = scene.add
      .rectangle(0, BAR_Y, BAR, 3, 0xc8423b)
      .setOrigin(0, 0.5)
      .setScrollFactor(0)
      .setDepth(1e5);
    this.name = scene.add
      .text(0, BAR_Y + 4, "GRUMPY GENERAL", {
        fontFamily: '"Press Start 2P"',
        fontSize: "8px",
        color: "#eef4f8",
      })
      .setOrigin(0.5, 0)
      .setScrollFactor(0)
      .setDepth(1e5);
    this.mark = scene.add
      .text(0, 0, "!", { fontFamily: '"Press Start 2P"', fontSize: "8px", color: "#fde68a" })
      .setOrigin(0.5, 1);
    for (let i = 0; i < STARS; i++) this.stars.push(scene.add.image(0, 0, "star"));
    this.hide();
  }

  draw(n: Night, time: number, top: number) {
    const { general: g, horde } = n;
    if (g.slot < 0 || !horde.grumpy(g.slot)) return this.hide();
    if (!this.name.visible)
      this.scene.tweens.add({
        targets: this.name,
        scale: { from: 2, to: 1 },
        duration: 400,
        ease: "Back.easeOut",
      }); // he wakes
    const x = Math.round(horde.x[g.slot]);
    const y = Math.round(horde.y[g.slot]);
    const left = Math.round(this.scene.scale.width / 2 - BAR / 2);
    this.plate.setVisible(true).setX(left + BAR / 2);
    this.track.setVisible(true).setX(left + BAR / 2);
    this.name.setVisible(true).setX(left + BAR / 2);
    this.fill.setVisible(true).setX(left);
    const width = Math.max(1, Math.round((BAR * horde.grump[g.slot]) / horde.full[g.slot]));
    if (width !== this.filled) this.fill.setSize((this.filled = width), 3);
    this.mark
      .setVisible(g.state === "telegraph")
      .setPosition(x, y - MARK_Y)
      .setDepth(y - top + 0.5);
    for (let i = 0; i < STARS; i++) {
      const a = time * SPIN + (i * Math.PI * 2) / STARS;
      this.stars[i]
        .setVisible(g.state === "open")
        .setPosition(Math.round(x + Math.cos(a) * ORBIT), Math.round(y - MARK_Y + 2 + Math.sin(a) * 2))
        .setDepth(y - top + 0.5);
    }
  }

  private hide() {
    this.plate.setVisible(false);
    this.track.setVisible(false);
    this.name.setVisible(false);
    this.fill.setVisible(false);
    this.mark.setVisible(false);
    for (let i = 0; i < STARS; i++) this.stars[i].setVisible(false);
  }
}
