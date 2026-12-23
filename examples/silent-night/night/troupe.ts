import Phaser from "phaser";
import { ELVES } from "../home/elves";
import { AINO, ALL, EETU, LUMI, PIPARI, TAHTI } from "./company";
import { CHIMES } from "./bells";
import { Capers } from "./capers";
import type { Figure } from "./figure";
import { Habits } from "./habits";
import type { Juice } from "./juice";
import type { Night } from "./night";
import { play } from "./sound";

const ICONS = ["crumb", "bell", "shield", "cookie", "mug"]; // by elf: over her head while she can help, over Aino's while she holds a crumb
const ICON_Y = 24; // px above her feet it floats
const BOB = 1.5; // px it bobs
const STEP = 0.15; // s per bob of a walking elf
const WAVE = 0.6; // s her arms stay up as she helps
const WINK = 3.4; // s between two blinks of a standing elf
const BLINK = 0.12; // s one lasts
const JIG = 5; // px they hop as they dance at a delivery
const REST = 1.5; // s the row stands before a snowball flies
const LOB = 0.6; // s it flies
const RING = 0.5; // s the bells' ring and the shield's ice show
const MIDDLE = 14; // px above the Wichtel's feet: his middle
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
  private readonly waving = new Float64Array(ALL); // s until when each has her arms up
  private readonly helped = new Uint16Array(ALL); // helps shown so far
  readonly ball: Phaser.GameObjects.Image; // their snowball fight's, read by tests
  readonly capers: Capers; // read by tests
  readonly habits: Habits; // read by tests
  private to = 1; // who it flies at
  private thrown = 0; // s the last one landed, or the row last walked
  private walked = 0; // s any of them last took a step
  private broke = -Infinity; // s the shield last broke

  constructor(scene: Phaser.Scene, figure: Figure, juice: Juice, count: number) {
    this.scene = scene;
    this.figure = figure;
    this.juice = juice;
    this.elves = ELVES.slice(0, count).map((elf) => scene.add.image(0, 0, elf.sprite).setOrigin(0.5, 1));
    this.capers = new Capers(scene, figure, count);
    this.habits = new Habits(scene, juice, count);
    this.icons = this.elves.map((_, k) => scene.add.image(0, 0, ICONS[k]).setVisible(false));
    this.ball = scene.add.image(0, 0, "snowball-small").setVisible(false);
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
      const walks = c.moves(k);
      if (walks) this.walked = time;
      const dances = n.cheer > 0;
      this.elves[k]
        .setTexture(this.pose(k, time, walks, dances || n.sled.riding > 0 || n.romp.flies))
        .setFlipX(dances && Math.floor(time * 6 + k) % 2 === 1);
      const lift = dances
        ? Math.round(Math.abs(Math.sin(time * 12 + k)) * JIG)
        : walks
          ? (Math.floor(time / STEP) + k) % 2
          : 0;
      this.elves[k].setPosition(ex, ey - lift).setDepth(ey - top);
    }
    this.capers.draw(n, this.elves, x, y, time);
    this.habits.draw(n, this.elves, [x, y], time - this.walked, time);
    this.help(n, x, y, time);
    this.play(n, time);
    fade(this.ring, c.since / RING, x, y - MIDDLE);
    fade(this.ice, (time - this.broke) / RING, x, y - MIDDLE);
  }

  /** Each help as it happens, and an icon over whoever can help now. */
  private help(n: Night, x: number, y: number, time: number) {
    const { company: c } = n;
    for (let k = 0; k < this.elves.length; k++) {
      const elf = this.elves[k];
      this.icons[k]
        .setVisible(!n.asleep && !n.won && !n.romp.flies && (k === AINO ? c.held > 0 : c.ready(k)))
        .setPosition(elf.x, elf.y - ICON_Y - Math.round((Math.sin(time * 4 + k) + 1) * BOB))
        .setDepth(elf.depth + 0.5);
      if (c.helped[k] !== this.helped[k]) this.show(k, x, y, time);
      this.helped[k] = c.helped[k];
    }
  }

  /** Elf k's texture: her arms up as she helps, throws or dances, else stepping, or standing with a blink now and then. */
  private pose(k: number, time: number, walks: boolean, dances: boolean) {
    const frames = FRAMES[k];
    if (time < this.waving[k] || (dances && Math.floor(time * 6) % 2 === 0)) return frames.up;
    if (walks) return frames.steps[(Math.floor(time / STEP) + k) % 2];
    return (time + k * 0.7) % WINK < BLINK ? frames.blink : frames.still;
  }

  /** While the row stands, one elf lobs a snowball at the next, who shakes it off. */
  private play(n: Night, time: number) {
    const { company: c } = n;
    if (c.prevX[1] !== c.x[1] || n.asleep || n.won || this.habits.own(time - this.walked)) this.thrown = time;
    const t = (time - this.thrown - REST) / LOB;
    const on = this.elves.length > 1 && t > 0 && t < 1;
    this.ball.setVisible(on);
    if (t >= 1) {
      const hit = this.elves[this.to];
      if (hit) this.juice.burst(hit.x, hit.y - 14, 4);
      this.to = (this.to + 1) % Math.max(1, this.elves.length);
      this.thrown = time;
    }
    if (!on) return;
    const from = (this.to + this.elves.length - 1) % this.elves.length;
    const a = this.elves[from];
    if (t < 0.4) this.waving[from] = time + 0.05;
    const b = this.elves[this.to];
    this.ball
      .setPosition(
        Math.round(Phaser.Math.Linear(a.x, b.x, t)),
        Math.round(Phaser.Math.Linear(a.y, b.y, t) - 12 - Math.sin(t * Math.PI) * 14),
      )
      .setDepth(Math.max(a.depth, b.depth) + 1);
  }

  /** Elf k's help, heard and seen; a fetched crumb already sounds as any crumb does. */
  private show(k: number, x: number, y: number, time: number) {
    this.waving[k] = time + WAVE;
    if (k === EETU) play("hush");
    if (k === PIPARI) {
      play("gift");
      this.figure.take("cookies");
    }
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

/** Each elf's textures, made once. */
const FRAMES = ELVES.map(({ sprite }) => ({
  still: sprite,
  steps: [`${sprite}-step-0`, `${sprite}-step-1`],
  blink: `${sprite}-blink`,
  up: `${sprite}-up`,
}));

/** A ring that widens and fades as `t` goes from 0 to 1. */
function fade(ring: Phaser.GameObjects.Image, t: number, x: number, y: number) {
  ring.setVisible(t < 1);
  if (t < 1)
    ring
      .setPosition(x, y)
      .setScale(0.6 + 0.4 * t)
      .setAlpha(1 - t);
}
