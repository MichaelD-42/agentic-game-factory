import type { Horde } from "./horde";
import { General, Notes } from "./general";
import type { Random } from "./random";
import type { Wichtel } from "./walk";

const PACE = 22; // px/s it trundles in
const NEAR = 130; // px from the Wichtel it stops
const CAROUSEL_GRUMP = 210; // grump points
export const SLOTS = 12; // ways its horses could leave, and
export const GAP = 3; // side by side of them none does: the way out
const HORSES = SLOTS - GAP; // in a ring
export const GALLOP = 80; // px/s: slower than he walks, so he reaches the gap from anywhere
export const LASTS = 2.8; // s a horse gallops: 224 px
export const HORSE = 8; // px: its body
export const AGAIN = 0.7; // s until the second ring
const ASIDE = Math.PI / 3; // rad the gap opens beside the Wichtel, each time on the other side
const SLOT = (Math.PI * 2) / SLOTS;

/** The Christmas market's boss, a carousel nobody rides any more: it turns faster and faster, then its wooden horses gallop out in
 * two widening rings, each with a gap to slip through, and it is dizzy from its own turning. */
export class Carousel extends General {
  override readonly name = "Grumpy Carousel";
  override readonly called = "Carousel";
  override readonly art = "carousel";
  protected override readonly pace = PACE;
  protected override readonly near = NEAR;
  override readonly notes = new Notes(2 * HORSES);
  override readonly sent = "woodhorse";
  gap = 0; // rad: the middle of the gap, shown while it warns
  private side = 1;
  private again = 0; // s until the second ring leaves; 0 for none

  /** Touching it never costs cocoa: only its horses do. */
  override bumps(i: number) {
    return i !== this.slot;
  }

  override threatens() {
    return false;
  }

  override step(w: Wichtel, horde: Horde, dt: number) {
    super.step(w, horde, dt);
    this.notes.fly(dt);
    if (this.again <= 0) return;
    this.again = Math.max(0, this.again - dt);
    if (this.again > 0) return;
    this.gap += this.side * SLOT;
    this.ring(horde);
  }

  override strike(w: Wichtel, body: number) {
    return this.reached(w, body + HORSE);
  }

  /** Where the gap will open. */
  protected override warn(w: Wichtel, horde: Horde) {
    this.side = -this.side;
    const at = Math.atan2(w.y - horde.y[this.slot], w.x - horde.x[this.slot]);
    this.gap = at + this.side * ASIDE;
  }

  protected override attack(horde: Horde) {
    this.ring(horde);
    this.again = AGAIN;
  }

  /** It stands and spins. */
  protected override charge() {}

  /** Which way horse `h` of a ring gallops, in radians. */
  way(h: number) {
    return this.gap + (h + (GAP + 1) / 2) * SLOT;
  }

  /** A horse every way but those in the gap. */
  private ring(horde: Horde) {
    const { x, y, vx, vy, life } = this.notes;
    for (let h = 0; h < HORSES; h++) {
      const k = life.indexOf(0);
      if (k < 0) return;
      const a = this.way(h);
      x[k] = horde.x[this.slot];
      y[k] = horde.y[this.slot];
      vx[k] = Math.cos(a) * GALLOP;
      vy[k] = Math.sin(a) * GALLOP;
      life[k] = LASTS;
    }
  }

  override wake(w: Wichtel, horde: Horde, ring: number, rand: Random) {
    super.wake(w, horde, ring, rand);
    if (this.slot >= 0) horde.full[this.slot] = horde.grump[this.slot] = CAROUSEL_GRUMP;
  }
}
