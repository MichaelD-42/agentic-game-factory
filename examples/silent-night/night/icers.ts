import { ICER, THROW, type Horde } from "./horde";
import { Throwers } from "./throwers";
import type { Wichtel } from "./walk";

const EVERY = 4; // s between two throws of one ice guard
export const SLICKS = 12; // patches on the floor at once: the oldest melts for a new one
export const MELT = 6; // s a patch lies
export const SLICK_X = 26; // px: a patch's half width and half height
export const SLICK_Y = 15;

/** Night 5's ice guards: each lobs a ball of ice at where the Wichtel stands, which leaves a patch he slides on. */
export class Icers extends Throwers {
  readonly x = new Float32Array(SLICKS);
  readonly y = new Float32Array(SLICKS);
  readonly left = new Float32Array(SLICKS); // s until each patch has melted; 0 is a free slot

  constructor() {
    super(ICER, THROW, EVERY);
  }

  override step(w: Wichtel, horde: Horde, dt: number) {
    const { land, toX, toY } = this.lobs;
    for (let k = 0; k < SLICKS; k++) this.left[k] = Math.max(0, this.left[k] - dt);
    for (let k = 0; k < land.length; k++)
      if (land[k] > 0 && land[k] - dt <= 1e-6) this.freeze(toX[k], toY[k]); // it lands this step, as `Lobs.step` counts
    super.step(w, horde, dt);
  }

  /** Whether (x, y) lies on a patch. */
  slick(x: number, y: number) {
    for (let k = 0; k < SLICKS; k++)
      if (this.left[k] > 0 && Math.hypot((x - this.x[k]) / SLICK_X, (y - this.y[k]) / SLICK_Y) < 1)
        return true;
    return false;
  }

  /** Whether the Wichtel slides: on the night's own `ice`, or on a patch. */
  slides({ x, y }: Wichtel, ice: (x: number, y: number) => boolean) {
    return ice(x, y) || this.slick(x, y);
  }

  private freeze(x: number, y: number) {
    let k = 0;
    for (let j = 1; j < SLICKS; j++) if (this.left[j] < this.left[k]) k = j;
    this.x[k] = x;
    this.y[k] = y;
    this.left[k] = MELT;
  }
}
