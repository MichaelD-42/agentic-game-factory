import { Dough } from "./dough";
import { AIR, BIG, BOSS_BALLS, three } from "./frostgrump";
import { General, Notes } from "./general";
import type { Horde } from "./horde";
import { Lobs } from "./lobs";
import type { Random } from "./random";
import type { Wichtel } from "./walk";

export const PACE = 24; // px/s he stomps in
export const NEAR = 130; // px from the Wichtel he telegraphs
export const ROLLS = 140; // px/s his rolling pin rolls: a second to where the Wichtel stood, so a step aside dodges it even in dough
const ROLL_LIFE = 2.2; // s it rolls
const PIN = 11; // px: half the rolling pin, for hits
const PINS = 2; // rolling at once: one an attack, and the last one still rolling
const BAKER_GRUMP = 210; // grump points

/** Night 4's boss, a huge grump in a chef's hat: he throws three lumps of dough round the Wichtel, which only stick, bowls his
 * rolling pin at him, and stands dizzy in his own flour. */
export class Baker extends General {
  override readonly name = "Grumpy Baker";
  override readonly called = "Baker";
  override readonly art = "baker";
  override readonly sent = "pin-boss";
  protected override readonly pace = PACE;
  protected override readonly near = NEAR;
  override readonly notes = new Notes(PINS);
  override readonly lobs = new Lobs(BOSS_BALLS, AIR, BIG);
  override readonly lump = "dough";
  override readonly dough = new Dough();

  /** Touching him never costs cocoa: only his rolling pin does. */
  override bumps(i: number) {
    return i !== this.slot;
  }

  override threatens() {
    return false;
  }

  override step(w: Wichtel, horde: Horde, dt: number) {
    this.lobs.step(dt);
    for (let k = 0; k < BOSS_BALLS; k++)
      if (this.lobs.fell(k)) this.dough.spill(this.lobs.toX[k], this.lobs.toY[k]);
    this.dough.step(dt);
    super.step(w, horde, dt);
    this.notes.fly(dt);
  }

  /** The rolling pin within reach of the Wichtel is spent on him. */
  override strike(w: Wichtel, body: number) {
    return this.reached(w, body + PIN);
  }

  /** Three landing shadows at the Wichtel, across the aim, thrown as the telegraph ends. */
  protected override warn(w: Wichtel, horde: Horde) {
    three(this, w, horde);
  }

  /** He stands and bowls. */
  protected override charge() {}

  protected override attack(horde: Horde) {
    const { x, y, vx, vy, life } = this.notes;
    const k = life.indexOf(0);
    if (k < 0) return;
    x[k] = horde.x[this.slot];
    y[k] = horde.y[this.slot];
    vx[k] = this.aimX * ROLLS;
    vy[k] = this.aimY * ROLLS;
    life[k] = ROLL_LIFE;
  }

  override wake(w: Wichtel, horde: Horde, ring: number, rand: Random) {
    super.wake(w, horde, ring, rand);
    if (this.slot >= 0) horde.full[this.slot] = horde.grump[this.slot] = BAKER_GRUMP;
  }
}
