import { MARCH, NUTCRACKER, type Horde } from "./horde";
import { General, Notes } from "./general";
import type { Random } from "./random";
import type { Wichtel } from "./walk";

export const PACE = 20; // px/s he marches in
export const NEAR = 110; // px from the Wichtel he telegraphs: his cork takes 0.7 s, so a step aside after the "!" dodges it
export const CORK_SPEED = 160; // px/s a cork flies
const CORK_LIFE = 2; // s a cork flies before it drops: 320 px, well past him
const CORK_SIZE = 3; // px: a cork's body for hits
const CORKS = 2; // corks in the air at once: one an attack, and the last one still flying
const SQUAD = 3; // wind-up soldiers who march out of him as he fires
const AHEAD = 22; // px in front of him along his aim they appear
const APART = 14; // px between two of them, side by side across his aim
const COLONEL_GRUMP = 160; // grump points

/** Night 4's boss, a big wind-up nutcracker with a toy cannon: he marches in, fires a cork at the Wichtel, a wind-up squad
 * marches out of him at the Wichtel, and he stands open while his key turns. */
export class Colonel extends General {
  override readonly name = "Clockwork Colonel";
  override readonly called = "Colonel";
  override readonly art = "colonel";
  override readonly sent = "cork";
  protected override readonly pace = PACE;
  protected override readonly near = NEAR;
  override readonly notes = new Notes(CORKS);

  /** Touching him never costs cocoa: only his corks and his soldiers do. */
  override bumps(i: number) {
    return i !== this.slot;
  }

  override threatens() {
    return false;
  }

  override step(w: Wichtel, horde: Horde, dt: number) {
    super.step(w, horde, dt);
    const { x, y, vx, vy, life } = this.notes;
    for (let k = 0; k < CORKS; k++) {
      if (life[k] <= 0) continue;
      life[k] = Math.max(0, life[k] - dt);
      x[k] += vx[k] * dt;
      y[k] += vy[k] * dt;
    }
  }

  /** A cork within reach of the Wichtel is spent on him: true once it lands. */
  override strike(w: Wichtel, body: number) {
    const { x, y, life } = this.notes;
    for (let k = 0; k < CORKS; k++) {
      if (life[k] <= 0 || Math.hypot(x[k] - w.x, y[k] - w.y) >= body + CORK_SIZE) continue;
      life[k] = 0;
      this.hitX = x[k];
      this.hitY = y[k];
      return true;
    }
    return false;
  }

  /** He stands and fires. */
  protected override charge() {}

  /** A cork leaves the cannon along his aim, and a wind-up squad marches out of him the same way. */
  protected override attack(horde: Horde) {
    const { x, y, vx, vy, life } = this.notes;
    const hx = horde.x[this.slot];
    const hy = horde.y[this.slot];
    const { aimX: ax, aimY: ay } = this;
    const k = life.indexOf(0);
    if (k >= 0) {
      x[k] = hx;
      y[k] = hy;
      vx[k] = ax * CORK_SPEED;
      vy[k] = ay * CORK_SPEED;
      life[k] = CORK_LIFE;
    }
    for (let j = 0; j < SQUAD; j++) {
      const across = (j - (SQUAD - 1) / 2) * APART;
      horde.spawnAt(
        hx + ax * AHEAD - ay * across,
        hy + ay * AHEAD + ax * across,
        NUTCRACKER,
        ax * MARCH,
        ay * MARCH,
      ); // wind-up ones, as every soldier of the factory
    }
  }

  override wake(w: Wichtel, horde: Horde, ring: number, rand: Random) {
    super.wake(w, horde, ring, rand);
    if (this.slot >= 0) horde.full[this.slot] = horde.grump[this.slot] = COLONEL_GRUMP;
  }
}
