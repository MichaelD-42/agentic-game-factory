import { MAX, RADIUS, type Horde } from "./horde";
import type { Wichtel } from "./walk";

export const EVERY = 0.7; // s between throws
export const RANGE = 160; // px: the nearest grump within it is the target, about a third of the screen's width
const FLY = 180; // px/s, twice the Wichtel's walk
const LIFE = RANGE / FLY; // s a cookie flies: as far as the range
const SIZE = 3; // px: a cookie's body for hits, a little under its 7 px look
export const FLYING = 32; // cookies in the air at once: one a throw outlives the next by far
export const PULL = 48; // px around the Wichtel a crumb flies to him from
const ZIP = 200; // px/s a pulled crumb flies, faster than he walks
const CAUGHT = 4; // px from him a crumb counts
export const CRUMBS = 200; // crumbs lying in the snow at once

/** Cookies in flight: a fixed pool in typed arrays, so a step allocates nothing. */
export class Cookies {
  readonly x = new Float32Array(FLYING);
  readonly y = new Float32Array(FLYING);
  readonly vx = new Float32Array(FLYING);
  readonly vy = new Float32Array(FLYING);
  readonly life = new Float32Array(FLYING); // s left in the air; 0 is a free slot
  private wait = EVERY;

  /** Throws at the nearest grump when due, flies every cookie, and lets a hit calm; returns how many Humbugs it calmed. */
  step(w: Wichtel, horde: Horde, crumbs: Crumbs, dt: number) {
    this.wait = Math.max(0, this.wait - dt);
    if (this.wait === 0 && this.throwAt(w, horde)) this.wait = EVERY;
    let calmed = 0;
    for (let c = 0; c < FLYING; c++) {
      if (this.life[c] <= 0) continue;
      this.life[c] = Math.max(0, this.life[c] - dt); // exactly 0 frees the slot for indexOf
      this.x[c] += this.vx[c] * dt;
      this.y[c] += this.vy[c] * dt;
      const i = this.touching(c, horde);
      if (i < 0) continue;
      this.life[c] = 0;
      if (!horde.hit(i)) continue;
      calmed++;
      crumbs.drop(horde.x[i], horde.y[i]);
    }
    return calmed;
  }

  private throwAt(w: Wichtel, horde: Horde) {
    const i = nearest(w, horde);
    const c = this.life.indexOf(0);
    if (i < 0 || c < 0) return false;
    const d = Math.hypot(horde.x[i] - w.x, horde.y[i] - w.y) || 1;
    this.x[c] = w.x;
    this.y[c] = w.y;
    this.vx[c] = ((horde.x[i] - w.x) / d) * FLY;
    this.vy[c] = ((horde.y[i] - w.y) / d) * FLY;
    this.life[c] = LIFE;
    return true;
  }

  private touching(c: number, horde: Horde) {
    for (let i = 0; i < MAX; i++) {
      if (horde.grumpy(i) && Math.hypot(horde.x[i] - this.x[c], horde.y[i] - this.y[c]) < SIZE + RADIUS)
        return i;
    }
    return -1;
  }
}

/** The grumpy Humbug nearest the Wichtel within RANGE, or -1. */
function nearest(w: Wichtel, horde: Horde) {
  let best = -1;
  let bestD = RANGE;
  for (let i = 0; i < MAX; i++) {
    if (!horde.grumpy(i)) continue;
    const d = Math.hypot(horde.x[i] - w.x, horde.y[i] - w.y);
    if (d >= bestD) continue;
    best = i;
    bestD = d;
  }
  return best;
}

/** Gingerbread crumbs in the snow; a full pool drops over the oldest. */
export class Crumbs {
  readonly x = new Float32Array(CRUMBS);
  readonly y = new Float32Array(CRUMBS);
  readonly alive = new Uint8Array(CRUMBS);
  private next = 0;

  drop(x: number, y: number) {
    this.x[this.next] = x;
    this.y[this.next] = y;
    this.alive[this.next] = 1;
    this.next = (this.next + 1) % CRUMBS;
  }

  /** Crumbs within PULL fly to the Wichtel; returns how many reached him. */
  step(w: Wichtel, dt: number) {
    let caught = 0;
    for (let i = 0; i < CRUMBS; i++) {
      if (!this.alive[i]) continue;
      const dx = w.x - this.x[i];
      const dy = w.y - this.y[i];
      const d = Math.hypot(dx, dy);
      if (d >= PULL) continue;
      if (d < CAUGHT + ZIP * dt) {
        this.alive[i] = 0;
        caught++;
        continue;
      }
      this.x[i] += (dx / d) * ZIP * dt;
      this.y[i] += (dy / d) * ZIP * dt;
    }
    return caught;
  }
}
