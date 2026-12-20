import Phaser from "phaser";
import type { Night } from "./night";

const FIRST = 45; // s of the night until Santa first flies by
const AGAIN = 95; // s between two flights
const LASTS = 9; // s the moon shows
const R = 22; // px: its radius
const AT = [0.78, 84]; // share of the view's width and px from its top, under the HUD's plate
const FADE = 1.5; // s it comes and goes
const SOFT = 0.85;

/** The moon, baked once: candle yellow, two craters. */
export function bakeMoon(scene: Phaser.Scene) {
  const texture = scene.textures.createCanvas("moon", 2 * R + 1, 2 * R + 1)!;
  const ctx = texture.getContext();
  for (let y = -R; y <= R; y++)
    for (let x = -R; x <= R; x++) {
      if (Math.hypot(x, y) > R) continue;
      const crater = Math.hypot(x + 8, y + 6) < 5 || Math.hypot(x - 7, y - 9) < 4;
      ctx.fillStyle = crater ? "#eed58a" : Math.hypot(x, y) > R - 2 ? "#fff6cf" : "#fde68a";
      ctx.fillRect(x + R, y + R, 1, 1);
    }
  texture.refresh();
}

/** Every minute and a half the moon comes out and Santa's sleigh flies across it; looks only, and only under an open sky. */
export class Moon {
  readonly disc: Phaser.GameObjects.Image; // read by tests
  readonly sleigh: Phaser.GameObjects.Image; // read by tests

  constructor(scene: Phaser.Scene) {
    const over = (key: string) =>
      scene.add
        .image(0, 0, key)
        .setScrollFactor(0)
        .setDepth(1e5 - 4)
        .setVisible(false);
    this.disc = over("moon");
    this.sleigh = over("flight");
  }

  draw({ clock, place, general, asleep, won }: Night, cam: Phaser.Cameras.Scene2D.Camera) {
    const t = (clock - FIRST) % AGAIN;
    const indoors = place.ground === "factory" || place.ground === "castle";
    const on = t >= 0 && t < LASTS && !indoors && general.slot < 0 && !asleep && !won;
    this.disc.setVisible(on);
    this.sleigh.setVisible(on);
    if (!on) return;
    const x = Math.round(cam.width * AT[0]);
    const alpha = SOFT * Math.min(1, t / FADE, (LASTS - t) / FADE);
    this.disc.setPosition(x, AT[1]).setAlpha(alpha);
    const way = t / LASTS - 0.5;
    this.sleigh
      .setPosition(Math.round(x + way * 110), Math.round(AT[1] - 12 * Math.cos(way * 3) + 6))
      .setAlpha(alpha);
  }
}
