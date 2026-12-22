import type { Horde } from "./horde";
import { General } from "./general";
import { AIR, BIG, BOSS_BALLS, three } from "./frostgrump";
import { Lobs } from "./lobs";
import type { Random } from "./random";
import { Roots } from "./roots";
import type { Wichtel } from "./walk";

const PACE = 24; // px/s he shuffles in
const NEAR = 130; // px from the Wichtel he stops: his line of roots reaches past there
const FIR_GRUMP = 210; // grump points
export const DECKED = 12; // baubles and lights he wears once he smiles

/** The enchanted forest's boss, an old fir who sulks since nobody ever decorated him: his roots come up along a line through the
 * Wichtel while he shakes three cones out of his branches, and every cookie hangs something on him. */
export class GrumpyFir extends General {
  override readonly name = "Grumpy Fir";
  override readonly called = "Fir";
  override readonly art = "grumpyfir";
  override readonly lump = "cone";
  protected override readonly pace = PACE;
  protected override readonly near = NEAR;
  override readonly lobs = new Lobs(BOSS_BALLS, AIR, BIG);
  override readonly roots = new Roots();

  /** Touching him never costs cocoa: only his roots and cones do. */
  override bumps(i: number) {
    return i !== this.slot;
  }

  override threatens() {
    return false;
  }

  override step(w: Wichtel, horde: Horde, dt: number) {
    this.lobs.step(dt);
    this.roots.step(dt);
    super.step(w, horde, dt);
  }

  /** A root or a cone that reaches the Wichtel. */
  override strike(w: Wichtel, body: number) {
    const k = this.roots.hit(w, body);
    if (k < 0) return this.lobbed(w, body);
    this.hitX = this.roots.x[k];
    this.hitY = this.roots.y[k];
    return true;
  }

  /** The roots' line through where the Wichtel stands, and the cones' shadows. */
  protected override warn(w: Wichtel, horde: Horde) {
    this.roots.warn(horde.x[this.slot], horde.y[this.slot], w.x, w.y);
    three(this, w, horde);
  }

  protected override attack() {
    this.roots.burst();
  }

  /** He stands and shakes. */
  protected override charge() {}

  /** His roots go back under as he smiles. */
  override pacified(horde: Horde) {
    const won = super.pacified(horde);
    if (won) this.roots.clear();
    return won;
  }

  /** How much hangs on him: more with every cookie, all of it once he smiles. */
  decked({ grump, full }: Horde) {
    if (this.slot < 0) return 0;
    return Math.floor(DECKED * (1 - grump[this.slot] / full[this.slot]));
  }

  override wake(w: Wichtel, horde: Horde, ring: number, rand: Random) {
    super.wake(w, horde, ring, rand);
    if (this.slot >= 0) horde.full[this.slot] = horde.grump[this.slot] = FIR_GRUMP;
  }
}
