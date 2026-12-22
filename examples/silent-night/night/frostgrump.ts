import type { Horde } from "./horde";
import { CHARGE, General, TELEGRAPH } from "./general";
import { Lobs } from "./lobs";
import type { Random } from "./random";
import type { Wichtel } from "./walk";

export const PACE = 40; // px/s he skirts in
export const NEAR = 130; // px from the Wichtel he telegraphs: his slide from there reaches where the Wichtel stood
export const SLIDE_BY = 142; // px his slide carries him across the ice
const SKIRT = 1; // how much of his march goes round the Wichtel against towards him: 45°, so he comes in along a curve
export const BIG = 12; // px: a big snowball's body where it lands
const BESIDE = 30; // px either side of the Wichtel the outer two land, across his aim
export const AIR = 0.5; // s a big snowball flies: thrown as the telegraph ends, it lands mid-slide
const FROST_GRUMP = 225; // grump points
export const BOSS_BALLS = 6; // big snowballs in the air at once: an attack's three, and the next telegraph's

/** A boss's three big snowballs from his slot, at the Wichtel and BESIDE px either side across his aim, landing as his
 * telegraph ends: the Frost Grump's, and the Humbug King's from his second phase. */
export function three(boss: General, w: Wichtel, horde: Horde) {
  const x = horde.x[boss.slot];
  const y = horde.y[boss.slot];
  for (let k = -1; k <= 1; k++)
    boss.lobs.lob(x, y, w.x - boss.aimY * BESIDE * k, w.y + boss.aimX * BESIDE * k, TELEGRAPH);
}

/** Night 3's boss, a big snowball grump: he skirts round the Wichtel along the ice, marks three landing shadows at him,
 * lobs three big snowballs there and slides across the ice at him. */
export class FrostGrump extends General {
  override readonly name = "Frost Grump";
  override readonly called = "Frost Grump";
  override readonly art = "frost";
  protected override readonly pace = PACE;
  protected override readonly near = NEAR;
  override readonly dash = SLIDE_BY / CHARGE;
  override readonly lobs = new Lobs(BOSS_BALLS, AIR, BIG);

  override step(w: Wichtel, horde: Horde, dt: number) {
    this.lobs.step(dt);
    super.step(w, horde, dt);
  }

  /** A big snowball that landed on the Wichtel this step is spent on him. */
  override strike(w: Wichtel, body: number) {
    return this.lobbed(w, body);
  }

  /** He comes in along a curve round the Wichtel, as along a lake's shore. */
  protected override approach(horde: Horde, ux: number, uy: number, dt: number) {
    const s = Math.hypot(1, SKIRT);
    super.approach(horde, (ux - uy * SKIRT) / s, (uy + ux * SKIRT) / s, dt);
  }

  /** Three landing shadows at the Wichtel, across the aim, thrown as the telegraph ends. */
  protected override warn(w: Wichtel, horde: Horde) {
    three(this, w, horde);
  }

  override wake(w: Wichtel, horde: Horde, ring: number, rand: Random) {
    super.wake(w, horde, ring, rand);
    if (this.slot >= 0) horde.full[this.slot] = horde.grump[this.slot] = FROST_GRUMP;
  }
}
