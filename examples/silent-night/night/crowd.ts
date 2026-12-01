import Phaser from "phaser";
import { GENERAL, MAX, NUTCRACKER } from "./horde";
import type { General } from "./general";
import type { Night } from "./night";
import { VARIANTS } from "./humbugs";

const WADDLE = 0.2; // s per waddle frame
const BAR_Y = 15; // px above the feet the grump bar floats, just over the head
const BARS = Array.from({ length: 8 }, (_, fill) => `bar-${fill}`); // texture keys by eighths filled, made once
const NUT = ["nut-0", "nut-1", "nut-0-calm", "nut-1-calm"]; // a nutcracker's looks, in the order of a slot's
const GEN = ["general-0", "general-1", "general-0-calm", "general-1-calm"];
const BLINK = 0.1; // s per red blink while the General telegraphs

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
  draw(n: Night, wx: number, time: number, top: number) {
    const { horde, general } = n;
    for (let i = 0; i < MAX; i++) {
      const image = this.images[i];
      const bar = this.bars[i];
      const boss = horde.kind[i] === GENERAL;
      const hurt = !boss && horde.grumpy(i) && horde.grump[i] < horde.full(i); // the General's bar is the HUD's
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
        .setTexture(this.texture(n, i, frame, calm))
        .setFlipX(calm ? x < wx : x > wx) // a calm one faces the way it waddles, away from him; a nutcracker faces front either way
        .setDepth(y - top);
      tint(
        image,
        boss && general.state === "telegraph" && Math.floor(time / BLINK) % 2 === 0,
        horde.flash[i] > 0,
      );
      if (hurt)
        bar
          .setPosition(x, y - BAR_Y)
          .setTexture(BARS[Math.min(7, Math.max(1, Math.round((8 * horde.grump[i]) / horde.full(i))))])
          .setDepth(y - top + 0.5);
      this.shadows[i].setPosition(x, y);
    }
  }

  /** Slot i's look this frame: its own waddle, a nutcracker's march, or the General's stance. */
  private texture({ horde, general }: Night, i: number, frame: number, calm: boolean) {
    if (horde.kind[i] === GENERAL) return look(general, frame, calm);
    return (horde.kind[i] === NUTCRACKER ? NUT : this.looks[i])[frame + (calm ? 2 : 0)];
  }
}

/** The General's texture: dizzy while open, standing still while he telegraphs, else marching or dashing. */
function look(general: General, frame: number, calm: boolean) {
  if (calm) return GEN[frame + 2];
  if (general.state === "open") return "general-0-dizzy";
  return GEN[general.state === "telegraph" ? 0 : frame];
}

/** Red while the General telegraphs, white after a hit, else its own colours. */
function tint(image: Phaser.GameObjects.Image, warn: boolean, hit: boolean) {
  if (warn) image.setTint(0xc8423b).setTintMode(Phaser.TintModes.FILL);
  else if (hit) image.setTint(0xffffff).setTintMode(Phaser.TintModes.FILL);
  else image.clearTint();
}
