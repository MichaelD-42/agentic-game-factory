import type Phaser from "phaser";
import { t } from "../lang";
import { hang } from "./hud";
import type { Night } from "./night";
import { BATH } from "./sauna";
import { STYLE } from "./sleepy";
import { play } from "./sound";

const PIPE_X = 5; // px from the door to the stove pipe's middle
const PIPE_Y = 30; // px from its foot up to the pipe's top
const PUFFS = 5;
const RISE = 22; // px a puff climbs
const RATE = 0.5; // puff cycles a second
const RUSH = 3; // times as fast while he pours water on the stones
const OVER = 38; // px above its foot the sign hangs
const STEAM = 4; // puffs off him after it
const STEP = 4; // px from the door up to the sauna's foot: he stands in front of it

/** Draws the night's sauna, its smoke, the sign while it would help him, and the steam off him once he has been in. */
export class Bath {
  readonly hut: Phaser.GameObjects.Image; // read by tests
  readonly sign: Phaser.GameObjects.Text; // read by tests
  private readonly puffs: Phaser.GameObjects.Image[];
  private readonly steam: Phaser.GameObjects.Image[];
  private was = 0; // s of his bath left on the last frame

  constructor(scene: Phaser.Scene) {
    const puff = () => scene.add.image(0, 0, "smoke").setVisible(false);
    this.hut = scene.add.image(0, 0, "sauna").setOrigin(0.5, 1).setVisible(false);
    this.puffs = Array.from({ length: PUFFS }, puff);
    this.steam = Array.from({ length: STEAM }, puff);
    this.sign = scene.add
      .text(0, 0, t("Sauna: +1 mug"), {
        ...STYLE,
        color: "#fde68a",
        backgroundColor: "#0b1118",
        padding: { x: 3, y: 3 },
      })
      .setOrigin(0.5, 1)
      .setDepth(1e5 - 2)
      .setVisible(false);
  }

  /** (wx, wy) is where the Wichtel is drawn this frame. */
  draw(n: Night, wx: number, wy: number, top: number, time: number) {
    const { sauna: s } = n;
    const x = Math.round(s.x);
    const y = Math.round(s.y) - STEP;
    this.hut
      .setVisible(s.stands)
      .setPosition(x, y)
      .setDepth(y - top);
    this.sign.setVisible(s.open(n));
    hang(this.sign, x, y, OVER + Math.round(Math.sin(time * 4) + 1), top);
    if (s.inside > 0 && this.was === 0) play("hiss");
    if (s.inside === 0 && this.was > 0) play("cocoa");
    this.was = s.inside;
    const rate = s.inside > 0 ? RATE * RUSH : RATE;
    for (let i = 0; i < PUFFS; i++) {
      const rise = (time * rate + i / PUFFS) % 1;
      this.puffs[i]
        .setVisible(s.stands)
        .setPosition(
          Math.round(x + PIPE_X + Math.sin((time + i) * 2) * 3),
          Math.round(y - PIPE_Y - rise * RISE),
        )
        .setAlpha(1 - rise)
        .setDepth(y - top + 1);
    }
    for (let i = 0; i < STEAM; i++) {
      const rise = (time * 0.8 + i / STEAM) % 1;
      this.steam[i]
        .setVisible(s.pink > 0 && !n.asleep)
        .setPosition(Math.round(wx + (i - 1.5) * 5 + Math.sin(time * 3 + i)), Math.round(wy - 14 - rise * 18))
        .setAlpha((1 - rise) * Math.min(0.8, s.pink / BATH))
        .setDepth(wy - top + 2);
    }
  }
}
