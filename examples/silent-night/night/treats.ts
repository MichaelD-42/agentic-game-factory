import Phaser from "phaser";
import { CRUMBS, FLYING, type Cookies, type Crumbs } from "./cookies";

const HAND = 8; // px above the feet a cookie flies at: the Wichtel's mittens
const SPIN = 720; // degrees a cookie turns per second

/** Draws cookies in the air and crumbs in the snow: one image per pool slot, made once. */
export class Treats {
  private readonly cookies: Phaser.GameObjects.Image[] = [];
  private readonly crumbs: Phaser.GameObjects.Image[] = [];

  constructor(scene: Phaser.Scene) {
    for (let i = 0; i < FLYING; i++) this.cookies.push(scene.add.image(0, 0, "cookie").setVisible(false));
    for (let i = 0; i < CRUMBS; i++) this.crumbs.push(scene.add.image(0, 0, "crumb").setVisible(false));
  }

  draw(cookies: Cookies, crumbs: Crumbs, time: number, top: number) {
    for (let i = 0; i < FLYING; i++) {
      const live = cookies.life[i] > 0;
      const image = this.cookies[i].setVisible(live);
      if (!live) continue;
      const y = Math.round(cookies.y[i]);
      image
        .setPosition(Math.round(cookies.x[i]), y - HAND)
        .setAngle(Math.round((time * SPIN) / 90) * 90) // quarter turns, so the pixels stay square
        .setDepth(y - top + 1);
    }
    for (let i = 0; i < CRUMBS; i++) {
      const image = this.crumbs[i].setVisible(crumbs.alive[i] === 1);
      if (!crumbs.alive[i]) continue;
      const y = Math.round(crumbs.y[i]);
      image.setPosition(Math.round(crumbs.x[i]), y - 1).setDepth(y - top);
    }
  }
}
