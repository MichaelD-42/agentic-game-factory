import { MAX, SNOWBALLER, THROW, type Horde } from "./horde";
import { Lobs } from "./lobs";
import type { Random } from "./random";
import type { Wichtel } from "./walk";

export const WINDUP = 0.5; // s he holds the snowball up before it flies: the warning
export const EVERY = 3; // s between two throws of one snowball grump
export const AIR = 1; // s a snowball flies: a walking Wichtel is 90 px on when it lands
export const SIZE = 6; // px: a snowball's body where it lands
export const BALLS = 24; // snowballs in the air at once

/** Night 3's snowball grumps: each that stands THROW px from the Wichtel winds up and lobs a snowball at where he stands. */
export class Throwers {
  readonly lobs = new Lobs(BALLS, AIR, SIZE);
  hitX = 0; // where what `strike` spent on him came from
  hitY = 0;
  private readonly wait = new Float32Array(MAX).fill(WINDUP); // s to each standing one's next throw
  private readonly kind: number;
  private readonly stop: number; // px from the Wichtel they stand
  private readonly every: number; // s between two throws of one

  constructor(kind = SNOWBALLER, stop = THROW, every = EVERY) {
    this.kind = kind;
    this.stop = stop;
    this.every = every;
  }

  step(w: Wichtel, horde: Horde, dt: number) {
    this.lobs.step(dt);
    for (let i = 0; i < MAX; i++) {
      if (!this.standing(w, horde, i)) {
        this.wait[i] = WINDUP; // arriving, or a new grump in this slot: he winds up at once
        continue;
      }
      this.wait[i] -= dt;
      if (this.wait[i] > 1e-6) continue;
      this.wait[i] += this.every;
      this.send(w, horde, i);
    }
  }

  protected send(w: Wichtel, horde: Horde, i: number) {
    this.lobs.lob(horde.x[i], horde.y[i], w.x, w.y, 0);
  }

  /** Whether what one of them sent reached the Wichtel this step: spent on him. */
  strike(w: Wichtel, body: number) {
    if (!this.lobs.strike(w, body)) return false;
    this.hitX = this.lobs.hitX;
    this.hitY = this.lobs.hitY;
    return true;
  }

  /** Whether slot i holds a snowball up, about to throw it. */
  winding(w: Wichtel, horde: Horde, i: number) {
    return this.standing(w, horde, i) && this.wait[i] <= WINDUP;
  }

  private standing(w: Wichtel, horde: Horde, i: number) {
    return (
      horde.kind[i] === this.kind &&
      horde.grumpy(i) &&
      Math.hypot(horde.x[i] - w.x, horde.y[i] - w.y) <= this.stop + 1
    );
  }
}

const PAIR = 2; // snowball grumps a march sends, side by side
const APART = 16; // px between them
const MOST = 4; // grumpy snowball grumps about at once, or their snowballs rain down without a gap to walk through
const LATER = 3; // the spawn table's row from which one pair more may be about

/** A pair of snowball grumps at one random point on the ring, as tough as the spawn table makes a Humbug. */
export function pair(horde: Horde, w: Wichtel, ring: number, rand: Random, wave: number) {
  let about = 0;
  for (let i = 0; i < MAX; i++) if (horde.kind[i] === SNOWBALLER && horde.grumpy(i)) about++;
  if (about > MOST - (wave < LATER ? PAIR : 0)) return;
  const angle = rand() * Math.PI * 2;
  const ox = Math.cos(angle);
  const oy = Math.sin(angle);
  for (let k = 0; k < PAIR; k++) {
    const along = (k - (PAIR - 1) / 2) * APART;
    horde.spawnAt(w.x + ox * ring - oy * along, w.y + oy * ring + ox * along, SNOWBALLER);
  }
}
