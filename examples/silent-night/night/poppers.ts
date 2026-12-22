import { Notes } from "./general";
import { POP, SHOOTER, type Horde } from "./horde";
import { Throwers } from "./throwers";
import type { Wichtel } from "./walk";

const EVERY = 5.5; // s between two corks of one toy soldier
export const CORK_SPEED = 125; // px/s: a cork from 130 px takes 1 s, after a 0.5 s warning; at 145 a player who only dodged slept on 21 of 50 factory nights, now on none (sim, 2026-12-22)
const LIFE = 2; // s a cork flies before it drops: 250 px, well past him
export const CORK = 4; // px: a cork's body
export const CORKS = 12; // corks in the air at once

/** Night 5's toy soldiers: each that stands POP px from the Wichtel levels its popgun and fires a cork straight at him. */
export class Poppers extends Throwers {
  readonly corks = new Notes(CORKS);

  constructor() {
    super(SHOOTER, POP, EVERY);
  }

  override step(w: Wichtel, horde: Horde, dt: number) {
    this.corks.fly(dt);
    super.step(w, horde, dt);
  }

  protected override send(w: Wichtel, horde: Horde, i: number) {
    const { x, y, vx, vy, life } = this.corks;
    const k = life.indexOf(0);
    if (k < 0) return;
    const dx = w.x - horde.x[i];
    const dy = w.y - horde.y[i];
    const d = Math.hypot(dx, dy) || 1;
    x[k] = horde.x[i];
    y[k] = horde.y[i];
    vx[k] = (dx / d) * CORK_SPEED;
    vy[k] = (dy / d) * CORK_SPEED;
    life[k] = LIFE;
  }

  override strike(w: Wichtel, body: number) {
    const k = this.corks.hit(w.x, w.y, body + CORK);
    if (k < 0) return false;
    this.hitX = this.corks.x[k];
    this.hitY = this.corks.y[k];
    return true;
  }
}
