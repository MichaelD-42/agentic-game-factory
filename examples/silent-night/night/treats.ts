import Phaser from "phaser";
import type { Juice } from "./juice";
import type { Night } from "./night";
import { Bath } from "./bath";
import { Toboggan } from "./toboggan";
import { Hunt } from "./hunt";
import { PartFind } from "./partfind";
import { cookieKey } from "../home/dress";
import type { Stash } from "../home/perks";
import { Wonders } from "./wonders";
import { CHIMNEY_X, CHIMNEY_Y } from "./hut";
import { ARC, CRUMBS, FLYING } from "./cookies";

const HAND = 8; // px above the feet a cookie flies at: the Wichtel's mittens
const LOB = 26; // px a delivery's crumb rises over its way out of the chimney
const SPIN = 720; // degrees a cookie turns per second

const KINDS = [0, 1, 2, 3, 4].map((k) => `crumb-${k}`); // a broken cookie, a star, a gingerbread man, an iced and a jam one, by slot
const GLINTS = KINDS.map((key) => `${key}~1`);
const TWINKLE = 0.7; // glints a second of each
const GLINT = 0.16; // of that time it glints, and it hops a px as it does

/** Draws cookies in the air, of the shape the child chose, crumbs in the snow and what else lies there: one image per pool slot, made once. */
export class Treats {
  private readonly cookies: Phaser.GameObjects.Image[] = [];
  private readonly crumbs: Phaser.GameObjects.Image[] = [];
  private readonly wonders: Wonders;
  readonly bath: Bath; // read by tests
  readonly toboggan: Toboggan; // read by tests
  readonly hunt: Hunt; // read by tests
  readonly find: PartFind; // read by tests

  constructor(scene: Phaser.Scene, juice: Juice, n: Night, stash: Stash) {
    this.wonders = new Wonders(scene, juice);
    this.hunt = new Hunt(scene, juice, n, stash);
    this.find = new PartFind(scene, juice, n, stash);
    this.bath = new Bath(scene);
    this.toboggan = new Toboggan(scene);
    for (let i = 0; i < FLYING; i++)
      this.cookies.push(scene.add.image(0, 0, cookieKey(stash.cookie)).setVisible(false));
    for (let i = 0; i < CRUMBS; i++)
      this.crumbs.push(scene.add.image(0, 0, KINDS[i % KINDS.length]).setVisible(false));
  }

  /** (x, y) is where the Wichtel is drawn this frame. */
  draw(n: Night, x: number, y: number, cam: Phaser.Cameras.Scene2D.Camera, time: number) {
    const { cookies, dropped: crumbs } = n;
    const top = cam.scrollY;
    this.wonders.draw(n, cam, time);
    this.hunt.draw(n, top, time);
    this.find.draw(n, time);
    this.bath.draw(n, x, y, top, time);
    this.toboggan.draw(n, x, y, top, time);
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
      const t = 1 - crumbs.air[i] / ARC; // 1 once it lies in the snow
      const x = Phaser.Math.Linear(crumbs.fromX + CHIMNEY_X, crumbs.x[i], t);
      const y = Phaser.Math.Linear(crumbs.fromY - CHIMNEY_Y, crumbs.y[i], t) - Math.sin(Math.PI * t) * LOB;
      const glints = (time * TWINKLE + i * 0.37) % 1 < GLINT;
      image
        .setTexture((glints ? GLINTS : KINDS)[i % KINDS.length])
        .setPosition(Math.round(x), Math.round(y) - (glints ? 2 : 1))
        .setDepth(Math.round(crumbs.y[i]) - top + (t < 1 ? 100 : 0)); // flying, over the hut
    }
  }
}
