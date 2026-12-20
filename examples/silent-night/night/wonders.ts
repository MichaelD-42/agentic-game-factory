import type Phaser from "phaser";
import { FADES, REACH } from "./finds";
import { RIPPLE } from "./smiles";
import type { Juice } from "./juice";
import type { Night } from "./night";
import { play } from "./sound";

const HOVER = 4; // px a find bobs over the snow
const RATE = 4; // rad a second
const BLINK = 0.15; // s a going bell blinks
const GLINT = 0.3; // s between two sparks over a find
const RINGS = [0, 14, 28]; // px the wave's rings run behind each other

/** Draws the great bell, its golden wave and Santa's sack, and the sparks over the golden grump. */
export class Wonders {
  private readonly bell: Phaser.GameObjects.Image;
  private readonly sack: Phaser.GameObjects.Image;
  private readonly shadows: Phaser.GameObjects.Image[];
  private readonly rings: Phaser.GameObjects.Image[];
  private readonly flash: Phaser.GameObjects.Rectangle;
  private readonly juice: Juice;
  private rung = 0;
  private glint = 0; // the last spark, counted from the scene's start

  constructor(scene: Phaser.Scene, juice: Juice) {
    this.juice = juice;
    const lying = (key: string) => scene.add.image(0, 0, key).setOrigin(0.5, 1).setVisible(false);
    this.bell = lying("great-bell");
    this.sack = lying("sack");
    this.shadows = [0, 1].map(() =>
      scene.add
        .image(0, 0, "shadow")
        .setAlpha(0.6)
        .setDepth(-1e5 + 1)
        .setVisible(false),
    );
    this.rings = RINGS.map(() =>
      scene.add
        .image(0, 0, "ripple")
        .setTint(0xfde68a)
        .setDepth(1e5 - 5)
        .setVisible(false),
    );
    this.flash = scene.add
      .rectangle(0, 0, 1, 1, 0xffb52e) // deep gold: candle yellow over blue snow came out grey
      .setOrigin(0)
      .setScrollFactor(0)
      .setDepth(1e5 - 6)
      .setAlpha(0);
  }

  draw(n: Night, cam: Phaser.Cameras.Scene2D.Camera, time: number) {
    const { finds: f, horde } = n;
    const bob = Math.round((Math.sin(time * RATE) + 1) * (HOVER / 2));
    const lies = f.bellFor > 0 && (f.bellFor > FADES || Math.floor(time / BLINK) % 2 === 0);
    this.bell
      .setVisible(lies)
      .setPosition(Math.round(f.bellX), Math.round(f.bellY) - bob)
      .setAngle(Math.round(Math.sin(time * RATE * 2)) * 8)
      .setDepth(f.bellY - cam.scrollY);
    this.sack
      .setVisible(f.sack)
      .setPosition(Math.round(f.sackX), Math.round(f.sackY) - bob)
      .setDepth(f.sackY - cam.scrollY);
    this.shadows[0].setVisible(lies).setPosition(Math.round(f.bellX), Math.round(f.bellY));
    this.shadows[1].setVisible(f.sack).setPosition(Math.round(f.sackX), Math.round(f.sackY));
    this.roll(n, cam);
    const glint = Math.floor(time / GLINT);
    if (glint === this.glint || n.won || n.asleep) return;
    this.glint = glint;
    if (f.bellFor > 0) this.juice.glint(f.bellX, f.bellY - 10);
    if (f.sack) this.juice.glint(f.sackX, f.sackY - 8);
    if (f.golden >= 0) this.juice.glint(horde.x[f.golden], horde.y[f.golden] - 10);
  }

  /** The bell's wave rolls out in three rings, and the whole snow glows as it sets off. */
  private roll({ finds: f, won, asleep }: Night, cam: Phaser.Cameras.Scene2D.Camera) {
    if (f.rung > this.rung) {
      play("toll");
      this.juice.shake(0.5, 6);
      this.juice.burst(f.bellX, f.bellY - 8, 60);
      this.flash.setSize(cam.width, cam.height);
    }
    this.rung = f.rung;
    const left = 1 - f.wave / REACH;
    const rolls = left > 0 && !won && !asleep;
    this.flash.setAlpha(rolls ? 0.32 * left ** 2 : 0);
    for (let k = 0; k < RINGS.length; k++) {
      const r = f.wave - RINGS[k];
      this.rings[k].setVisible(rolls && r > 0);
      if (rolls && r > 0)
        this.rings[k]
          .setPosition(Math.round(f.bellX), Math.round(f.bellY))
          .setScale(r / RIPPLE)
          .setAlpha(Math.min(1, left * 2));
    }
  }
}
