import type { Horde } from "./horde";
import { General, Notes } from "./general";
import { AIR, BIG, BOSS_BALLS, three } from "./frostgrump";
import { NOTES, NOTE_SIZE, fan } from "./choirmaster";
import { Lobs } from "./lobs";
import type { Random } from "./random";
import type { Wichtel } from "./walk";

export const PACE = 25; // px/s he walks in
export const SHOUT = 2; // s he stops and shouts between two phases
export const PHASES = 3; // a third of his grump bar each
export const FIGHT = 45; // s his bar takes to empty at the fastest, evenly: evolutions melted him in 17 to 26 s
const KING_GRUMP = 440; // grump points

/** Night 5's boss, the Humbug King: the General's charge, joined in phase 2 by the Frost Grump's three big snowballs and in
 * phase 3 by the Choirmaster's fan of notes; between phases he stops and shouts. */
export class King extends General {
  override readonly name = "Humbug King";
  override readonly called = "King";
  override readonly art = "king";
  override readonly width = 48;
  override readonly height = 64;
  protected override readonly pace = PACE;
  override readonly lobs = new Lobs(BOSS_BALLS, AIR, BIG);
  override readonly notes = new Notes(NOTES);
  phase = 1; // 1 to PHASES, by how much of his bar is left
  private awake = 0; // s since he woke

  override step(w: Wichtel, horde: Horde, dt: number) {
    this.lobs.step(dt);
    this.notes.fly(dt);
    this.rage(horde); // before he would telegraph on this step's march
    super.step(w, horde, dt);
    this.rage(horde); // as his dizzy spell ends: no step marching between
    if (this.slot < 0) return;
    this.awake += dt;
    horde.least = Math.max(0, Math.ceil(horde.full[this.slot] * (1 - this.awake / FIGHT)));
  }

  /** Back on his march after an attack, so nothing he sent is still in the air: a bar down past the next third starts the
   * next phase with a shout. */
  private rage(horde: Horde) {
    if (this.state !== "march" || !horde.grumpy(this.slot)) return;
    const left = horde.grump[this.slot] / horde.full[this.slot];
    const phase = Math.min(PHASES, PHASES - Math.ceil(left * PHASES) + 1);
    if (phase <= this.phase) return;
    this.phase = phase;
    this.state = "shout";
    this.time = SHOUT;
  }

  /** A big snowball or a note that reached the Wichtel this step is spent on him. */
  override strike(w: Wichtel, body: number) {
    return this.lobbed(w, body) || this.reached(w, body + NOTE_SIZE);
  }

  /** From phase 2, three landing shadows at the Wichtel, across the aim, thrown as the telegraph ends. */
  protected override warn(w: Wichtel, horde: Horde) {
    if (this.phase > 1) three(this, w, horde);
  }

  /** In phase 3 the charge starts with a fan of notes along his aim. */
  protected override attack(horde: Horde) {
    if (this.phase === PHASES)
      fan(this.notes, horde.x[this.slot], horde.y[this.slot], Math.atan2(this.aimY, this.aimX));
  }

  override wake(w: Wichtel, horde: Horde, ring: number, rand: Random) {
    super.wake(w, horde, ring, rand);
    if (this.slot >= 0) horde.full[this.slot] = horde.grump[this.slot] = KING_GRUMP;
  }
}
