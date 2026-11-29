import Phaser from "phaser";
import { bake } from "./art";
import { Forest } from "./forest";
import { Prints } from "./prints";
import { Controls, RADIUS } from "./stick";
import { walk, wichtel } from "./walk";

const STEP = 1 / 60; // s: the simulation's fixed step, drawn between steps on any display rate
const STRIDE = 0.14; // s per walk frame
const BOB = 1; // px the Wichtel lifts on a stride
const NOD = 0.45; // s per head position while he stands: up, down, up
const LERP = 0.12; // share of the gap the camera closes per 60 Hz frame
const AIM_Y = 8; // px above the feet the camera centres on: the Wichtel's middle

export class NightScene extends Phaser.Scene {
  readonly wichtel = wichtel(240, 135);
  private controls!: Controls;
  private forest!: Forest;
  private prints!: Prints;
  private sprite!: Phaser.GameObjects.Image;
  private shadow!: Phaser.GameObjects.Image;
  private lag = 0;
  private camX = 0; // the camera's eased position; the scroll itself is rounded so every layer agrees
  private camY = 0;
  private walked = 0;
  private idle = 0;

  constructor() {
    super("night");
  }

  create() {
    bake(this, RADIUS);
    const w = Object.assign(this.wichtel, wichtel(240, 135)); // a restarted night starts fresh
    this.lag = this.walked = this.idle = 0;
    this.forest = new Forest(this, w.x, w.y);
    this.prints = new Prints(this);
    this.shadow = this.add.image(w.x, w.y, "shadow").setAlpha(0.6);
    this.sprite = this.add.image(w.x, w.y, "wichtel-idle").setOrigin(0.5, 1);
    this.controls = new Controls(this);
    const cam = this.cameras.main;
    this.camX = w.x - cam.width / 2;
    this.camY = w.y - AIM_Y - cam.height / 2;
  }

  update(_time: number, delta: number) {
    const { wichtel: w, controls } = this;
    controls.read();
    this.lag += Math.min(delta, 250) / 1000;
    while (this.lag >= STEP) {
      walk(w, controls.move.x, controls.move.y, STEP);
      this.lag -= STEP;
    }
    const t = this.lag / STEP;
    const x = Phaser.Math.Linear(w.prevX, w.x, t);
    const y = Phaser.Math.Linear(w.prevY, w.y, t);
    // The camera is moved here, not by startFollow, so the snow, trees and Wichtel all draw at this
    // frame's scroll, and it aims at the feet, not the bobbing sprite.
    const cam = this.cameras.main;
    const follow = 1 - (1 - LERP) ** (delta / 16.67); // the same trail at any display rate
    this.camX = Phaser.Math.Linear(this.camX, x - cam.width / 2, follow);
    this.camY = Phaser.Math.Linear(this.camY, y - AIM_Y - cam.height / 2, follow);
    cam.setScroll(Math.round(this.camX), Math.round(this.camY));
    this.forest.follow(cam, x, y);
    this.draw(Math.round(x), Math.round(y), delta, cam.scrollY);
  }

  private draw(x: number, y: number, delta: number, top: number) {
    const moving = this.controls.move.lengthSq() > 0;
    this.walked = moving ? this.walked + delta / 1000 : 0;
    this.idle = moving ? 0 : this.idle + delta / 1000;
    const stride = moving && Math.floor(this.walked / STRIDE) % 2 === 0;
    const nod = !moving && Math.floor(this.idle / NOD) % 2 === 1;
    this.sprite
      .setPosition(x, y - (stride ? BOB : 0))
      .setTexture(stride ? "wichtel-stride" : nod ? "wichtel-bob" : "wichtel-idle")
      .setFlipX(this.wichtel.facing < 0)
      .setDepth(y - top);
    this.shadow.setPosition(x, y).setDepth(-1e5 + 1);
    this.prints.follow(x, y, y - top, delta);
  }
}
