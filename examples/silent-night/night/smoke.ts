import { MAX, PUFF, SMOKER, type Horde } from "./horde";
import type { Wichtel } from "./walk";

export const PUFFS = 8; // rings of smoke in the air at once
export const LASTS = 5; // s one drifts
const EVERY = 3.5; // s between two puffs of one smoking man
export const DRAWS = 0.5; // s before one his mouth is open: the warning
const DRIFT = 32; // px/s: a third of his walk
const THIN = 8; // px: a ring's reach as it leaves the pipe
const WIDE = 17; // and as it fades
const DAZED = 0.6; // the share of his speed the Wichtel has in one

/** The smoking men's rings of smoke, a fixed pool in typed arrays: whoever stands in one goes sluggish. */
export class Smoke {
  readonly x = new Float32Array(PUFFS);
  readonly y = new Float32Array(PUFFS);
  readonly age = new Float32Array(PUFFS).fill(LASTS); // s; LASTS is a free slot
  puffed = 0; // this night, read by the scene's sound
  private readonly vx = new Float32Array(PUFFS);
  private readonly vy = new Float32Array(PUFFS);

  step(horde: Horde, w: Wichtel, dt: number) {
    for (let k = 0; k < PUFFS; k++) {
      if (this.age[k] >= LASTS) continue;
      this.age[k] = Math.min(LASTS, this.age[k] + dt);
      this.x[k] += this.vx[k] * dt;
      this.y[k] += this.vy[k] * dt;
    }
    for (let i = 0; i < MAX; i++) if (horde.kind[i] === SMOKER && horde.grumpy(i)) this.draw(horde, i, w, dt);
  }

  /** Smoking man i draws on his pipe where he stands, and puffs a ring at the Wichtel. */
  private draw({ x, y, act, held }: Horde, i: number, w: Wichtel, dt: number) {
    const dx = w.x - x[i];
    const dy = w.y - y[i];
    const d = Math.hypot(dx, dy) || 1;
    if (d > PUFF + 1 || held[i] > 0) return;
    act[i] += dt;
    if (act[i] < EVERY) return;
    act[i] = 0;
    const k = this.age.indexOf(LASTS);
    if (k < 0) return;
    this.x[k] = x[i];
    this.y[k] = y[i];
    this.vx[k] = (dx / d) * DRIFT;
    this.vy[k] = (dy / d) * DRIFT;
    this.age[k] = 0;
    this.puffed++;
  }

  /** px ring `k` reaches: it widens as it drifts. */
  reach(k: number) {
    return THIN + ((WIDE - THIN) * this.age[k]) / LASTS;
  }

  /** The share of his speed the Wichtel has where he stands. */
  slows(w: Wichtel) {
    for (let k = 0; k < PUFFS; k++)
      if (this.age[k] < LASTS && Math.hypot(w.x - this.x[k], w.y - this.y[k]) < this.reach(k)) return DAZED;
    return 1;
  }
}

/** Whether a smoking man `act` s into his pipe is about to puff. */
export const drawing = (act: number) => act >= EVERY - DRAWS;
