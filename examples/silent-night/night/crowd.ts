import Phaser from "phaser";
import { MAX, type Horde } from "./horde";
import { VARIANTS } from "./humbugs";

const WADDLE = 0.2; // s per waddle frame

/** Draws the horde: one image per pool slot, made once, shown while its Humbug is alive. */
export class Crowd {
  private readonly images: Phaser.GameObjects.Image[] = [];
  private readonly shadows: Phaser.GameObjects.Image[] = [];
  private readonly looks: [string, string][] = []; // each slot's look in both waddle frames, built once

  constructor(scene: Phaser.Scene) {
    for (let i = 0; i < MAX; i++) {
      this.shadows.push(
        scene.add
          .image(0, 0, "shadow")
          .setAlpha(0.6)
          .setDepth(-1e5 + 1),
      );
      const v = (i * 7) % VARIANTS; // a stride coprime to VARIANTS, so neighbouring slots look different
      this.looks.push([`humbug-${v}-0`, `humbug-${v}-1`]);
      this.images.push(scene.add.image(0, 0, this.looks[i][0]).setOrigin(0.5, 1));
    }
  }

  // shortcut: Humbugs draw at the last step's position, not interpolated; fine at 60 Hz, add prev arrays if they judder at 120 Hz.
  draw(horde: Horde, wx: number, time: number, top: number) {
    for (let i = 0; i < MAX; i++) {
      const image = this.images[i];
      image.setVisible(horde.alive[i] === 1);
      this.shadows[i].setVisible(horde.alive[i] === 1);
      if (!horde.alive[i]) continue;
      const x = Math.round(horde.x[i]);
      const y = Math.round(horde.y[i]);
      const frame = (Math.floor(time / WADDLE) + i) % 2; // neighbours out of step, so a crowd shuffles
      image
        .setPosition(x, y)
        .setTexture(this.looks[i][frame])
        .setFlipX(x > wx)
        .setDepth(y - top);
      this.shadows[i].setPosition(x, y);
    }
  }
}
