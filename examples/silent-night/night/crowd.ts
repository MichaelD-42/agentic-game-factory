import Phaser from "phaser";
import { MAX, NUTCRACKER, type Horde } from "./horde";
import { VARIANTS } from "./humbugs";

const WADDLE = 0.2; // s per waddle frame
const BAR_Y = 15; // px above the feet the grump bar floats, just over the head
const BARS = Array.from({ length: 8 }, (_, fill) => `bar-${fill}`); // texture keys by eighths filled, made once
const NUT = ["nut-0", "nut-1", "nut-0-calm", "nut-1-calm"]; // a nutcracker's looks, in the order of a slot's

/** Draws the horde: one image per pool slot, made once, shown while its Humbug is alive. */
export class Crowd {
  private readonly images: Phaser.GameObjects.Image[] = [];
  private readonly shadows: Phaser.GameObjects.Image[] = [];
  private readonly bars: Phaser.GameObjects.Image[] = [];
  private readonly looks: string[][] = []; // each slot's looks, built once: two grumpy waddle frames, then two calm

  constructor(scene: Phaser.Scene) {
    for (let i = 0; i < MAX; i++) {
      this.shadows.push(
        scene.add
          .image(0, 0, "shadow")
          .setAlpha(0.6)
          .setDepth(-1e5 + 1),
      );
      const v = (i * 7) % VARIANTS; // a stride coprime to VARIANTS, so neighbouring slots look different
      this.looks.push([`humbug-${v}-0`, `humbug-${v}-1`, `humbug-${v}-0-calm`, `humbug-${v}-1-calm`]);
      this.images.push(scene.add.image(0, 0, this.looks[i][0]).setOrigin(0.5, 1));
      this.bars.push(scene.add.image(0, 0, "bar-1").setVisible(false));
    }
  }

  // shortcut: Humbugs draw at the last step's position, not interpolated; fine at 60 Hz, add prev arrays if they judder at 120 Hz.
  draw(horde: Horde, wx: number, time: number, top: number) {
    for (let i = 0; i < MAX; i++) {
      const image = this.images[i];
      const bar = this.bars[i];
      const hurt = horde.grumpy(i) && horde.grump[i] < horde.full(i);
      image.setVisible(horde.alive[i] === 1);
      this.shadows[i].setVisible(horde.alive[i] === 1);
      bar.setVisible(hurt);
      if (!horde.alive[i]) continue;
      const x = Math.round(horde.x[i]);
      const y = Math.round(horde.y[i]);
      const frame = (Math.floor(time / WADDLE) + i) % 2; // neighbours out of step, so a crowd shuffles
      const calm = horde.calm[i] > 0;
      image
        .setPosition(x, y)
        .setTexture((horde.kind[i] === NUTCRACKER ? NUT : this.looks[i])[frame + (calm ? 2 : 0)])
        .setFlipX(calm ? x < wx : x > wx) // a calm one faces the way it waddles, away from him; a nutcracker faces front either way
        .setDepth(y - top);
      if (horde.flash[i] > 0) image.setTint(0xffffff).setTintMode(Phaser.TintModes.FILL);
      else image.clearTint();
      if (hurt)
        bar
          .setPosition(x, y - BAR_Y)
          .setTexture(BARS[Math.min(7, Math.max(1, Math.round((8 * horde.grump[i]) / horde.full(i))))])
          .setDepth(y - top + 0.5);
      this.shadows[i].setPosition(x, y);
    }
  }
}
