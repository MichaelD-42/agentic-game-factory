import type Phaser from "phaser";
import { DRUMMER } from "./horde";
import type { Night } from "./night";
import { play } from "./sound";

const BEAT = 0.4; // s between two strokes: his arms change with every one
const HEARD = 220; // px from the Wichtel his drum is heard
const FAINT = 0.25; // how much his ring shows between two strokes
const LOUD = 0.75; // and on one

/** Draws the ring inside which the Drummer hurries the grumps, brighter on each stroke of his drum, and plays it. */
export class Drums {
  readonly ring: Phaser.GameObjects.Image; // read by tests
  private stroke = -1;

  constructor(scene: Phaser.Scene) {
    this.ring = scene.add
      .image(0, 0, "drumming")
      .setDepth(-1e5 + 2)
      .setVisible(false);
  }

  draw({ horde, wichtel: w, asleep, won }: Night, time: number) {
    const i = horde.drum;
    const drums = i >= 0 && horde.kind[i] === DRUMMER && horde.grumpy(i) && !asleep && !won;
    this.ring.setVisible(drums);
    if (!drums) return;
    const beat = time / BEAT;
    this.ring
      .setPosition(Math.round(horde.x[i]), Math.round(horde.y[i]))
      .setAlpha(FAINT + (LOUD - FAINT) * (1 - (beat % 1)));
    const stroke = Math.floor(beat);
    const dx = horde.x[i] - w.x;
    if (stroke !== this.stroke && Math.hypot(dx, horde.y[i] - w.y) < HEARD) play("drum", stroke % 4, dx);
    this.stroke = stroke;
  }
}
