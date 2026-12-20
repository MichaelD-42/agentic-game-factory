import { clearCrowd, type Bumped } from "./bump";
import type { Chimney } from "./chimneys";

const AFTER = 2; // deliveries made before it stands: beside the third sleigh
const ASIDE = 52; // px beside that sleigh
export const TOUCH = 10; // px from its door he goes in
export const BATH = 2; // s he sits in it, out of every grump's reach
const FRESH = 1.5; // s after it no grump costs cocoa
export const PINK = 8; // s he stays pink and steams
const STEPS = 16; // px it moves down off a belt at a time

type Bather = Bumped & { chimney: Chimney; mugs: number; place: { belt: (x: number, y: number) => number } };

/** The night's one sauna: from the third sleigh on it stands in the snow, and he goes in once, when a mug is missing. He comes
 * out with one mug back, and its steam clears the crowd at the door. */
export class Sauna {
  x = 0;
  y = 0;
  stands = false;
  used = false;
  inside = 0; // s left of his bath
  pink = 0; // s left he glows

  /** Whether it would help him now. */
  open(n: { cocoa: number; mugs: number }) {
    return this.stands && !this.used && n.cocoa < n.mugs;
  }

  step(n: Bather, dt: number) {
    const { wichtel: w } = n;
    if (!this.stands && n.chimney.lit && n.chimney.delivered === AFTER) this.build(n);
    this.pink = Math.max(0, this.pink - dt);
    if (this.inside === 0) {
      if (!this.open(n) || Math.hypot(w.x - this.x, w.y - this.y) > TOUCH) return;
      this.used = true;
      this.inside = BATH;
    }
    this.inside = Math.max(0, this.inside - dt);
    w.x = w.prevX = this.x;
    w.y = w.prevY = this.y;
    w.vx = w.vy = n.shoveX = n.shoveY = 0;
    n.safe = FRESH;
    if (this.inside > 0) return;
    n.cocoa = Math.min(n.cocoa + 1, n.mugs);
    this.pink = PINK;
    clearCrowd(n);
  }

  /** On the side of the sleigh further from every house delivered to, off the factory's belts. */
  private build({ chimney: c, place }: Bather) {
    const left = c.clearance(c.sleighX - ASIDE, c.sleighY) > c.clearance(c.sleighX + ASIDE, c.sleighY);
    this.x = c.sleighX + (left ? -ASIDE : ASIDE);
    this.y = c.sleighY;
    while (place.belt(this.x, this.y) !== 0) this.y += STEPS;
    this.stands = true;
  }
}
