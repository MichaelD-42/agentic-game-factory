import type { Bumped } from "./bump";
import type { Chimney } from "./chimneys";
import { calmBy, type Crumbs } from "./cookies";
import { GENERAL, MAX, type Horde } from "./horde";
import { onIce } from "./ice";

export const HOLES = 4; // cracks and holes at once
export const HOLE_X = 30; // px: a hole's half width and half height
export const HOLE_Y = 17;
export const WARN = 1.5; // s the ice cracks before it breaks: time to walk off it
export const OPEN = 4; // s a hole stays open, then it freezes over
const FIRST = 15; // s into the night the ice first cracks
const EVERY = 5; // s between two cracks
const AGAIN = 0.5; // s until it tries again where no one stood on the ice
const SEEN = 150; // px from the Wichtel a grump's ice still cracks: in view
const DOOR = 70; // px round the lit house and its sleigh the ice holds
const EDGE = 0.75; // the share of a hole his feet must be in before he falls, so its rim forgives him
export const UNDER = 0.7; // s he splashes about in it
export const LEAP = 0.45; // s his hop to the shore takes
const COLD = 2; // s he then shivers
const SHIVER = 0.5; // share of his speed meanwhile
const FRESH = 1.2; // s after it no grump costs cocoa; under SAFE - HIT (figure.ts), or he flashes red as if hit
const ROUND = 16; // ways he looks for the shore

type Skater = Bumped & {
  chimney: Chimney;
  dropped: Crumbs;
  pacified: number;
  place: { ground: string };
  sled: { riding: number };
  romp: { left: number };
  sauna: { inside: number };
};

/** The frozen lake's thin ice: it cracks under the Wichtel or a grump near him, breaks, and freezes over again. A grump who is
 * in the hole falls in and climbs out calmed; the Wichtel falls in, hops ashore and shivers, and keeps his cocoa. */
export class Cracks {
  readonly x = new Float32Array(HOLES);
  readonly y = new Float32Array(HOLES);
  readonly age = new Float32Array(HOLES).fill(WARN + OPEN); // s since it cracked; a free slot is as old as they get
  readonly wet = new Uint8Array(MAX); // grumps who fell in, until their slots are free
  dunks = 0; // times the Wichtel fell in
  bath = 0; // s left of his splashing and his hop ashore
  cold = 0; // s left he shivers
  private next = FIRST;
  private turn = 0; // cracks so far: every other one goes for a grump
  private fromX = 0; // the hole he is in, and the shore he hops to
  private fromY = 0;
  private toX = 0;
  private toY = 0;

  /** The share of his speed he walks at. */
  get slow() {
    return this.cold > 0 ? SHIVER : 1;
  }

  /** Whether hole `k` is open. */
  open(k: number) {
    return this.age[k] >= WARN && this.age[k] < WARN + OPEN;
  }

  /** Whether (x, y) lies in crack or hole `k`, within `share` of its size. */
  within(k: number, x: number, y: number, share = 1) {
    return Math.hypot((x - this.x[k]) / HOLE_X, (y - this.y[k]) / HOLE_Y) < share;
  }

  step(n: Skater, dt: number) {
    if (n.place.ground !== "lake") return;
    for (let i = 0; i < MAX; i++) if (n.horde.grumpy(i) || !n.horde.alive[i]) this.wet[i] = 0;
    this.cold = Math.max(0, this.cold - dt);
    this.next -= dt;
    if (this.next <= 0) this.next = this.crack(n) ? EVERY : AGAIN;
    for (let k = 0; k < HOLES; k++) {
      this.age[k] = Math.min(WARN + OPEN, this.age[k] + dt);
      if (this.open(k)) this.swallow(n, k);
    }
    if (this.bath > 0) this.splash(n, dt);
  }

  /** Cracks the ice under him, or every other time under a grump near him; false where neither stands on enough of it. */
  private crack(n: Skater) {
    const { wichtel: w, horde } = n;
    const k = this.age.findIndex((age) => age >= WARN + OPEN);
    if (k < 0) return false;
    if (this.turn % 2 === 0 && this.breaks(n, k, w.x, w.y)) return true;
    for (let i = 0; i < MAX; i++)
      if (
        horde.grumpy(i) &&
        horde.kind[i] !== GENERAL &&
        Math.hypot(horde.x[i] - w.x, horde.y[i] - w.y) < SEEN
      )
        if (this.breaks(n, k, horde.x[i], horde.y[i])) return true;
    return this.breaks(n, k, w.x, w.y);
  }

  /** Starts crack `k` at (x, y), unless its rim would leave the ice or it lies at a house, its sleigh or another hole. */
  private breaks({ chimney: c }: Skater, k: number, x: number, y: number) {
    for (let a = 0; a < 8; a++) {
      const angle = (a * Math.PI) / 4;
      if (!onIce(x + Math.cos(angle) * HOLE_X, y + Math.sin(angle) * HOLE_Y)) return false;
    }
    if (c.lit && Math.min(Math.hypot(c.x - x, c.y - y), Math.hypot(c.sleighX - x, c.sleighY - y)) < DOOR)
      return false;
    for (let j = 0; j < HOLES; j++) if (this.age[j] < WARN + OPEN && this.within(j, x, y, 2)) return false;
    this.x[k] = x;
    this.y[k] = y;
    this.age[k] = 0;
    this.turn++;
    return true;
  }

  /** Open hole `k` takes whoever stands in it. */
  private swallow(n: Skater, k: number) {
    const { horde, wichtel: w } = n;
    for (let i = 0; i < MAX; i++) {
      if (!this.sinks(horde, i) || !this.within(k, horde.x[i], horde.y[i])) continue;
      n.pacified += calmBy(horde, n.dropped, i, horde.grump[i]);
      this.wet[i] = 1;
    }
    if (this.bath > 0 || this.cold > 0 || n.sled.riding + n.romp.left + n.sauna.inside > 0) return;
    if (!this.within(k, w.x, w.y, EDGE)) return;
    this.dunks++;
    this.bath = UNDER + LEAP;
    this.fromX = this.x[k];
    this.fromY = this.y[k];
    this.ashore();
  }

  private sinks(horde: Horde, i: number) {
    return horde.grumpy(i) && horde.kind[i] !== GENERAL && !horde.aloft(i);
  }

  /** The nearest snow round the hole he is in. */
  private ashore() {
    for (let d = HOLE_X; ; d += 8)
      for (let a = 0; a < ROUND; a++) {
        const angle = (a * 2 * Math.PI) / ROUND;
        this.toX = this.fromX + Math.cos(angle) * d;
        this.toY = this.fromY + Math.sin(angle) * d;
        if (!onIce(this.toX, this.toY)) return;
      }
  }

  /** He splashes about, then hops ashore, in place of his walk; no grump costs cocoa meanwhile. */
  private splash(n: Skater, dt: number) {
    const { wichtel: w } = n;
    this.bath = Math.max(0, this.bath - dt);
    const t = 1 - Math.min(1, this.bath / LEAP);
    w.x = this.fromX + (this.toX - this.fromX) * t;
    w.y = this.fromY + (this.toY - this.fromY) * t;
    if (t === 0) [w.prevX, w.prevY] = [w.x, w.y];
    w.vx = w.vy = n.shoveX = n.shoveY = 0;
    n.safe = FRESH;
    if (this.bath === 0) this.cold = COLD;
  }
}
