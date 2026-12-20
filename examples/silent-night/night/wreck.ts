import Phaser from "phaser";
import type { Chimney } from "./chimneys";

const BESIDE = [-27, -5] as const; // px from the present to the sleigh's foot, behind it
const HOP = 1.5; // s between two hops of the present
const HIGH = 5; // px
const AIR = 0.45; // s a hop takes
const GLINTS: [number, number][] = [
  [-13, -20],
  [12, -24],
  [14, -7],
]; // px from the present's foot: where they twinkle, by turns
const TWINKLE = 0.8; // s each

/** Santa's crashed sleigh, and before it the big present that hops and glitters until he fetches it. */
export class Wreck {
  private readonly sleigh: Phaser.GameObjects.Image;
  readonly present: Phaser.GameObjects.Image; // read by tests
  private readonly shadow: Phaser.GameObjects.Image;
  private readonly spot: Phaser.GameObjects.Image;
  private readonly glints: Phaser.GameObjects.Image[];

  constructor({ add }: Phaser.Scene) {
    this.spot = add.image(0, 0, "spot").setDepth(-1e5 + 2); // the hut's ring, so it reads as a goal
    this.shadow = add.image(0, 0, "shadow").setScale(1.5, 1);
    this.sleigh = add.image(0, 0, "sleigh").setOrigin(0.5, 1);
    this.present = add.image(0, 0, "gift-big").setOrigin(0.5, 1);
    this.glints = GLINTS.map(() => add.image(0, 0, "spark").setBlendMode(Phaser.BlendModes.ADD));
  }

  draw(c: Chimney, top: number, time: number) {
    const x = Math.round(c.sleighX);
    const y = Math.round(c.sleighY);
    const waits = c.lit && !c.carrying;
    const depth = y - top;
    this.sleigh
      .setVisible(c.lit)
      .setPosition(x + BESIDE[0], y + BESIDE[1])
      .setDepth(depth + BESIDE[1]);
    this.spot.setVisible(waits).setPosition(x, y);
    this.shadow
      .setVisible(waits)
      .setPosition(x, y)
      .setDepth(depth - 0.2);
    const air = (time % HOP) / AIR;
    const up = air < 1 ? Math.sin(Math.PI * air) : 0;
    const land = air >= 1 && air < 1.3 ? 1 : 0; // squashed for a moment as it lands
    this.present
      .setVisible(waits)
      .setPosition(x, y - Math.round(up * HIGH))
      .setScale(1 + land * 0.1, 1 - land * 0.12)
      .setDepth(depth - 0.1);
    for (let k = 0; k < GLINTS.length; k++) {
      const t = (time / TWINKLE + k / GLINTS.length) % 1;
      this.glints[k]
        .setVisible(waits)
        .setPosition(x + GLINTS[k][0], y + GLINTS[k][1])
        .setAlpha(Math.sin(Math.PI * t))
        .setDepth(depth);
    }
  }
}
