import type { Bumped } from "./bump";
import type { Chimney } from "./chimneys";
import { calmBy, type Crumbs } from "./cookies";
import { GENERAL, MAX, WAGON, type Horde } from "./horde";
import type { Wichtel } from "./walk";

const AFTER = 1; // deliveries made before it stands: on the way to the second sleigh
const FAR = 110; // px along that way
const TOUCH = 12; // px from it he hops on
export const RIDE = 2.4; // s it carries him
const FAST = 250; // px/s
const TURN = 3.2; // radians a second he steers it
const WIDE = 14; // px beside him it still bowls a grump over
export const TUMBLE = 0.7; // s a bowled grump somersaults
const FRESH = 1; // s after it no grump costs cocoa
const STEPS = 16; // px it moves down off a belt at a time

type Rider = Bumped & {
  chimney: Chimney;
  dropped: Crumbs;
  pacified: number;
  place: { belt: (x: number, y: number) => number };
};

/** The night's one sled: he hops on, whizzes off, steers a little, and bowls over every grump in the way, who gets up giggling. */
export class Sled {
  x = 0;
  y = 0;
  stands = false;
  used = false;
  riding = 0; // s left of his ride
  angle = 0; // radians: where it goes
  readonly tumbles = new Float32Array(MAX); // s left of each grump's somersault

  step(n: Rider, dt: number) {
    const { wichtel: w, chimney: c } = n;
    for (let i = 0; i < MAX; i++) this.tumbles[i] = Math.max(0, this.tumbles[i] - dt);
    if (!this.stands && !this.used && c.lit && c.delivered === AFTER) this.place(n);
    if (this.stands && Math.hypot(w.x - this.x, w.y - this.y) < TOUCH) {
      this.stands = false;
      this.used = true;
      this.riding = RIDE;
      this.angle = Math.atan2(c.goalY - w.y, c.goalX - w.x);
    }
    if (this.riding > 0) this.ride(n, dt);
  }

  private place({ wichtel: w, chimney: c, place }: Rider) {
    const d = Math.hypot(c.sleighX - w.x, c.sleighY - w.y) || 1;
    this.x = w.x + ((c.sleighX - w.x) / d) * FAR;
    this.y = w.y + ((c.sleighY - w.y) / d) * FAR;
    while (place.belt(this.x, this.y) !== 0) this.y += STEPS;
    this.stands = true;
  }

  private ride(n: Rider, dt: number) {
    const { wichtel: w, horde } = n;
    this.riding = Math.max(0, this.riding - dt);
    this.steer(w, dt);
    w.x = w.prevX + Math.cos(this.angle) * FAST * dt; // in place of his walk
    w.y = w.prevY + Math.sin(this.angle) * FAST * dt;
    w.facing = Math.cos(this.angle) < 0 ? -1 : 1;
    n.shoveX = n.shoveY = 0;
    n.safe = FRESH;
    for (let i = 0; i < MAX; i++) if (this.reaches(horde, i, w)) this.bowl(n, i);
  }

  /** Turns towards where he would walk. */
  private steer(w: Wichtel, dt: number) {
    if (Math.hypot(w.vx, w.vy) < 1) return;
    const off = Math.atan2(w.vy, w.vx) - this.angle;
    const turn = Math.atan2(Math.sin(off), Math.cos(off)); // the short way round
    this.angle += Math.max(-TURN * dt, Math.min(TURN * dt, turn));
  }

  private reaches(horde: Horde, i: number, w: Wichtel) {
    return (
      horde.grumpy(i) && horde.kind[i] !== GENERAL && Math.hypot(horde.x[i] - w.x, horde.y[i] - w.y) < WIDE
    );
  }

  private bowl(n: Rider, i: number) {
    const head = n.horde.kind[i] === WAGON ? n.horde.head[i] : i; // a wagon goes with its engine
    n.pacified += calmBy(n.horde, n.dropped, i, n.horde.grump[head]);
    this.tumbles[i] = TUMBLE;
  }
}
