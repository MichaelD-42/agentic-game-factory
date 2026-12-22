import { Avalanche } from "./avalanche";
import type { Horde } from "./horde";
import { General } from "./general";
import { AIR, BIG, BOSS_BALLS, three } from "./frostgrump";
import { Lobs } from "./lobs";
import type { Random } from "./random";
import type { Wichtel } from "./walk";

const PACE = 26; // px/s he stomps in
const NEAR = 125; // px from the Wichtel he stops
const YETI_GRUMP = 215; // grump points

/** The snowy mountain's boss, a yeti who only has cold ears: he stomps an avalanche loose, and the next time lobs three big
 * snowballs instead, in turns. */
export class Yeti extends General {
  override readonly name = "Grumpy Yeti";
  override readonly called = "Yeti";
  override readonly art = "yeti";
  protected override readonly pace = PACE;
  protected override readonly near = NEAR;
  override readonly lobs = new Lobs(BOSS_BALLS, AIR, BIG);
  override readonly avalanche = new Avalanche();
  private attacks = 0;

  /** Touching him never costs cocoa: only his snow does. */
  override bumps(i: number) {
    return i !== this.slot;
  }

  override threatens() {
    return false;
  }

  override step(w: Wichtel, horde: Horde, dt: number) {
    this.lobs.step(dt);
    this.avalanche.step(horde, dt);
    super.step(w, horde, dt);
  }

  /** The avalanche, which shoves him out to the nearer side, or a snowball that landed on him. */
  override strike(w: Wichtel, body: number) {
    if (!this.avalanche.covers(w.x, w.y, body)) return this.lobbed(w, body);
    this.hitX = this.avalanche.x;
    this.hitY = w.y;
    return true;
  }

  protected override warn(w: Wichtel, horde: Horde) {
    if (this.attacks++ % 2 === 0) this.avalanche.warn(w);
    else three(this, w, horde);
  }

  protected override attack() {
    if (this.avalanche.marked) this.avalanche.start();
  }

  /** He stands and beats his chest. */
  protected override charge() {}

  override wake(w: Wichtel, horde: Horde, ring: number, rand: Random) {
    super.wake(w, horde, ring, rand);
    if (this.slot >= 0) horde.full[this.slot] = horde.grump[this.slot] = YETI_GRUMP;
  }
}
