import { MAX, SNOWBALLER, THROW, type Horde } from "./horde";
import { Lobs } from "./lobs";
import type { Random } from "./random";
import type { Wichtel } from "./walk";

export const WINDUP = 0.5; // s he holds the snowball up before it flies: the warning
export const EVERY = 3; // s between two throws of one snowball grump
export const AIR = 1; // s a snowball flies: a walking Wichtel is 90 px on when it lands
export const SIZE = 4; // px: a snowball's body where it lands
export const BALLS = 24; // snowballs in the air at once

/** Night 3's snowball grumps: each that stands THROW px from the Wichtel winds up and lobs a snowball at where he stands. */
export class Throwers {
  readonly lobs = new Lobs(BALLS, AIR, SIZE);
  private readonly wait = new Float32Array(MAX).fill(WINDUP); // s to each standing snowball grump's next throw

  step(w: Wichtel, horde: Horde, dt: number) {
    this.lobs.step(dt);
    for (let i = 0; i < MAX; i++) {
      if (!this.standing(w, horde, i)) {
        this.wait[i] = WINDUP; // arriving, or a new grump in this slot: he winds up at once
        continue;
      }
      this.wait[i] -= dt;
      if (this.wait[i] > 1e-6) continue;
      this.wait[i] += EVERY;
      this.lobs.lob(horde.x[i], horde.y[i], w.x, w.y, 0);
    }
  }

  /** Whether slot i holds a snowball up, about to throw it. */
  winding(w: Wichtel, horde: Horde, i: number) {
    return this.standing(w, horde, i) && this.wait[i] <= WINDUP;
  }

  private standing(w: Wichtel, horde: Horde, i: number) {
    return (
      horde.kind[i] === SNOWBALLER &&
      horde.grumpy(i) &&
      Math.hypot(horde.x[i] - w.x, horde.y[i] - w.y) <= THROW + 1
    );
  }
}

const PAIR = 2; // snowball grumps a march sends, side by side
const APART = 16; // px between them
const MOST = 4; // grumpy snowball grumps about at once, or their snowballs rain down without a gap to walk through

/** A pair of snowball grumps at one random point on the ring, as tough as the spawn table makes a Humbug. */
export function pair(horde: Horde, w: Wichtel, ring: number, rand: Random) {
  let about = 0;
  for (let i = 0; i < MAX; i++) if (horde.kind[i] === SNOWBALLER && horde.grumpy(i)) about++;
  if (about > MOST - PAIR) return;
  const angle = rand() * Math.PI * 2;
  const ox = Math.cos(angle);
  const oy = Math.sin(angle);
  for (let k = 0; k < PAIR; k++) {
    const along = (k - (PAIR - 1) / 2) * APART;
    horde.spawnAt(w.x + ox * ring - oy * along, w.y + oy * ring + ox * along, SNOWBALLER);
  }
}
