import { Notes } from "./general";
import { MAX, PUSH, ROLLER, rooted, type Horde } from "./horde";
import { Throwers } from "./throwers";
import type { Wichtel } from "./walk";

const EVERY = 4.5; // s between two snowballs of one hare
export const BALL_SPEED = 110; // px/s: a ball let go PUSH px off reaches where he stood in 1.2 s, after a 0.5 s warning
export const LIVES = 2.2; // s it rolls before it falls apart: 242 px
export const SMALL = 5; // px: its body as the hare lets go, and
export const LARGE = 12; // as it falls apart: it grows all the way
export const SNOWBALLS = 6; // rolling at once
const BOWLED = 1; // s a grump it rolled over sits in the snow

/** The snowy mountain's hares: each that stands PUSH px from the Wichtel lets its snowball go straight at him, which grows as it
 * rolls and bowls over the grumps in its way. */
export class Rollers extends Throwers {
  readonly balls = new Notes(SNOWBALLS);

  constructor() {
    super(ROLLER, PUSH, EVERY);
  }

  override step(w: Wichtel, horde: Horde, dt: number) {
    this.balls.fly(dt);
    for (let k = 0; k < SNOWBALLS; k++) if (this.balls.life[k] > 0) this.bowl(k, horde);
    super.step(w, horde, dt);
  }

  /** px: ball k's body by now. */
  size(k: number) {
    return LARGE - (LARGE - SMALL) * (this.balls.life[k] / LIVES);
  }

  /** Whoever ball k rolls over sits down; no hare, no boss and no train. */
  private bowl(k: number, horde: Horde) {
    const { x, y } = this.balls;
    for (let i = 0; i < MAX; i++) {
      if (!horde.grumpy(i) || horde.steady(i) || rooted(horde.kind[i]) || horde.kind[i] === ROLLER) continue;
      if (Math.hypot(horde.x[i] - x[k], horde.y[i] - y[k]) < horde.radius(i) + this.size(k))
        horde.held[i] = BOWLED;
    }
  }

  protected override send(w: Wichtel, horde: Horde, i: number) {
    const { x, y, vx, vy, life } = this.balls;
    const k = life.indexOf(0);
    if (k < 0) return;
    const dx = w.x - horde.x[i];
    const dy = w.y - horde.y[i];
    const d = Math.hypot(dx, dy) || 1;
    x[k] = horde.x[i];
    y[k] = horde.y[i];
    vx[k] = (dx / d) * BALL_SPEED;
    vy[k] = (dy / d) * BALL_SPEED;
    life[k] = LIVES;
  }

  override strike(w: Wichtel, body: number) {
    const { x, y, life } = this.balls;
    for (let k = 0; k < SNOWBALLS; k++) {
      if (life[k] <= 0 || Math.hypot(x[k] - w.x, y[k] - w.y) >= body + this.size(k)) continue;
      life[k] = 0;
      this.hitX = x[k];
      this.hitY = y[k];
      return true;
    }
    return false;
  }
}
