import Phaser from "phaser";
import { ELVES } from "../home/elves";
import { AINO, ALL, EETU, LUMI, TAHTI } from "./company";
import { CHIMES } from "./bells";
import type { Figure } from "./figure";
import type { Juice } from "./juice";
import type { Night } from "./night";
import { play } from "./sound";

const ICONS = ["crumb", "bell", "shield", "mug"]; // by elf: over her head while she can help, over Aino's while she holds a crumb
const ICON_Y = 24; // px above her feet it floats
const BOB = 1.5; // px it bobs
const STEP = 0.15; // s per bob of a walking elf
const RING = 0.5; // s the bells' ring and the shield's ice show
const MIDDLE = 8; // px above the Wichtel's feet: his middle
const ICE = 24; // ice sparks a shield breaks into

/** Draws the elves who come along, what each has ready, and each help as it happens. */
export class Troupe {
  readonly elves: Phaser.GameObjects.Image[]; // read by tests
  private readonly icons: Phaser.GameObjects.Image[];
  private readonly ring: Phaser.GameObjects.Image;
  private readonly ice: Phaser.GameObjects.Image;
  private readonly scene: Phaser.Scene;
  private readonly figure: Figure;
  private readonly juice: Juice;
  private readonly helped = new Uint16Array(ALL); // helps shown so far
  private broke = -Infinity; // s the shield last broke

  constructor(scene: Phaser.Scene, figure: Figure, juice: Juice, count: number) {
    this.scene = scene;
    this.figure = figure;
    this.juice = juice;
    this.elves = ELVES.slice(0, count).map((elf) => scene.add.image(0, 0, elf.sprite).setOrigin(0.5, 1));
    this.icons = this.elves.map((_, k) => scene.add.image(0, 0, ICONS[k]).setVisible(false));
    const ring = (key: string, tint: number) =>
      scene.add
        .image(0, 0, key)
        .setTint(tint)
        .setDepth(1e5 - 6)
        .setVisible(false);
    this.ring = ring(CHIMES[CHIMES.length - 1], 0xfde68a); // 72 px, as far as his bells hold grumps
    this.ice = ring("pop-2", 0xbfe3f5);
  }

  /** `t`: how far the frame is between the last step and the next; (x, y) is where the Wichtel is drawn. */
  draw(n: Night, t: number, x: number, y: number) {
    const { company: c } = n;
    const time = this.scene.time.now / 1000;
    const top = this.scene.cameras.main.scrollY;
    for (let k = 0; k < this.elves.length; k++) {
      const ex = Math.round(Phaser.Math.Linear(c.prevX[k], c.x[k], t));
      const ey = Math.round(Phaser.Math.Linear(c.prevY[k], c.y[k], t));
      const walks = c.prevX[k] !== c.x[k] || c.prevY[k] !== c.y[k];
      const lift = walks ? (Math.floor(time / STEP) + k) % 2 : 0;
      this.elves[k].setPosition(ex, ey - lift).setDepth(ey - top);
      this.icons[k]
        .setVisible(!n.asleep && !n.won && (k === AINO ? c.held > 0 : c.ready(k)))
        .setPosition(ex, ey - ICON_Y - Math.round((Math.sin(time * 4 + k) + 1) * BOB))
        .setDepth(ey - top + 0.5);
      if (c.helped[k] !== this.helped[k]) this.show(k, x, y, time);
      this.helped[k] = c.helped[k];
    }
    fade(this.ring, c.since / RING, x, y - MIDDLE);
    fade(this.ice, (time - this.broke) / RING, x, y - MIDDLE);
  }

  /** Elf k's help, heard and seen; a fetched crumb already sounds as any crumb does. */
  private show(k: number, x: number, y: number, time: number) {
    if (k === EETU) play("hush");
    if (k === TAHTI) {
      play("cocoa");
      this.figure.take("mug");
    }
    if (k !== LUMI) return;
    play("shield");
    this.broke = time;
    this.juice.burst(x, y - MIDDLE, ICE);
    this.juice.shake(0.15, 3);
  }
}

/** A ring that widens and fades as `t` goes from 0 to 1. */
function fade(ring: Phaser.GameObjects.Image, t: number, x: number, y: number) {
  ring.setVisible(t < 1);
  if (t < 1)
    ring
      .setPosition(x, y)
      .setScale(0.6 + 0.4 * t)
      .setAlpha(1 - t);
}
