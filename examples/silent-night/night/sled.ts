import type { Bumped } from "./bump";
import type { Chimney } from "./chimneys";
import { calmBy, type Crumbs } from "./cookies";
import { GENERAL, MAX, WAGON, type Horde } from "./horde";
import type { Wichtel } from "./walk";

const FAR = 110; // px along the way to a sleigh it stands
const TOUCH = 12; // px from it he hops on
export const RIDE = 3.6; // s it carries him
const FAST = 250; // px/s
const TURN = 3.2; // radians a second he steers it
const WIDE = 14; // px beside him it still bowls a grump over
export const TUMBLE = 0.7; // s a bowled grump somersaults
const FRESH = 1; // s after it no grump costs cocoa
const STEPS = 16; // px it moves down off a belt at a time

type Bowling = { horde: Horde; dropped: Crumbs; pacified: number };
type Rider = Bumped &
  Bowling & {
    chimney: Chimney;
    place: { belt: (x: number, y: number) => number };
    romp: { left: number };
  };

/** `angle`, at most `most` nearer to where he would walk. */
export function bend(angle: number, { vx, vy }: Wichtel, most: number) {
  if (Math.hypot(vx, vy) < 1) return angle;
  const off = Math.atan2(vy, vx) - angle;
  const turn = Math.atan2(Math.sin(off), Math.cos(off)); // the short way round
  return angle + Math.max(-most, Math.min(most, turn));
}

/** The night's sled, waiting anew on the way to every sleigh after the first: he hops on, whizzes off, steers a little, and bowls over every grump in the way, who gets up giggling. */
export class Sled {
  x = 0;
  y = 0;
  stands = false;
  private ways = 0; // deliveries made when it was last put out: none on the way to the first sleigh
  riding = 0; // s left of his ride
  angle = 0; // radians: where it goes
  readonly tumbles = new Float32Array(MAX); // s left of each grump's somersault

  step(n: Rider, dt: number) {
    const { wichtel: w, chimney: c } = n;
    for (let i = 0; i < MAX; i++) this.tumbles[i] = Math.max(0, this.tumbles[i] - dt);
    if (c.lit && c.delivered > this.ways) this.place(n);
    if (this.stands && n.romp.left === 0 && Math.hypot(w.x - this.x, w.y - this.y) < TOUCH) {
      this.stands = false;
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
    this.ways = c.delivered;
  }

  private ride(n: Rider, dt: number) {
    const { wichtel: w, horde } = n;
    this.riding = Math.max(0, this.riding - dt);
    this.angle = bend(this.angle, w, TURN * dt);
    w.x = w.prevX + Math.cos(this.angle) * FAST * dt; // in place of his walk
    w.y = w.prevY + Math.sin(this.angle) * FAST * dt;
    w.facing = Math.cos(this.angle) < 0 ? -1 : 1;
    n.shoveX = n.shoveY = 0;
    n.safe = FRESH;
    for (let i = 0; i < MAX; i++) if (this.reaches(horde, i, w)) this.bowl(n, i);
  }

  private reaches(horde: Horde, i: number, w: Wichtel) {
    return (
      horde.grumpy(i) && horde.kind[i] !== GENERAL && Math.hypot(horde.x[i] - w.x, horde.y[i] - w.y) < WIDE
    );
  }

  /** Calms grump i, who somersaults. */
  bowl(n: Bowling, i: number) {
    const head = n.horde.kind[i] === WAGON ? n.horde.head[i] : i; // a wagon goes with its engine
    n.pacified += calmBy(n.horde, n.dropped, i, n.horde.grump[head]);
    this.tumbles[i] = TUMBLE;
  }
}
