import type Phaser from "phaser";
import { Carousel, GAP, SLOTS } from "./carousel";
import type { Night } from "./night";

const OVER = 1e5 - 30; // over the booths, which would hide it
const WAYS = SLOTS - GAP; // its horses take
const DOTS = 5; // along each of them
const FROM = 46; // px from its middle to the first
const STEP = 17; // px between two

/** What only the Grumpy Carousel has: while it warns, a red dotted line every way a horse will gallop, and none in the gap. */
export class Merry {
  readonly dots: Phaser.GameObjects.Image[]; // read by tests

  constructor(scene: Phaser.Scene) {
    this.dots = Array.from({ length: WAYS * DOTS }, () =>
      scene.add.image(0, 0, "aim").setDepth(OVER).setVisible(false),
    );
  }

  draw({ general: ride, horde, asleep, won }: Night) {
    if (!(ride instanceof Carousel)) return;
    const on = ride.state === "telegraph" && !asleep && !won;
    for (let k = 0; k < this.dots.length; k++) {
      this.dots[k].setVisible(on);
      if (!on) continue;
      const a = ride.way(k % WAYS);
      const r = FROM + STEP * Math.floor(k / WAYS);
      this.dots[k].setPosition(
        Math.round(horde.x[ride.slot] + Math.cos(a) * r),
        Math.round(horde.y[ride.slot] + Math.sin(a) * r),
      );
    }
  }
}
