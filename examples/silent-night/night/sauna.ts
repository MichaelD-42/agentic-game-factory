import { clearCrowd, type Bumped } from "./bump";
import type { Chimney } from "./chimneys";

const AFTER = 2; // deliveries made before it stands: beside the third sleigh
const ASIDE = 76; // px beside that sleigh, so the ring round its present and the stand's own stay apart
export const TOUCH = 10; // px from its door he goes in
export const BATH = 2; // s he sits in it, out of every grump's reach
export const COUNTER = 24; // px: the ring before the cocoa stand he stands in, this wide each way and half as tall
export const POUR = 1.5; // s he stands in it for his mug
const FRESH = 1.3; // s after it no grump costs cocoa; under SAFE - HIT (figure.ts), or he flashes red as if hit
export const PINK = 8; // s he stays pink and steams
const STANDS = ["village", "market", "bakery", "factory"]; // where a cocoa stand is in its place: he drinks at the counter, in sight
const STEPS = 16; // px it moves down off a belt at a time

type Bather = Bumped & {
  chimney: Chimney;
  mugs: number;
  place: { ground: string; belt: (x: number, y: number) => number };
};

/** Whether the night on this ground has a cocoa stand for its sauna. */
export const pours = (ground: string) => STANDS.includes(ground);

/** The night's one sauna: from the third sleigh on it stands in the snow, and he goes in once, when a mug is missing. He comes
 * out with one mug back, and its steam clears the crowd at the door. At a cocoa stand he stays free to walk, as at a delivery. */
export class Sauna {
  x = 0;
  y = 0;
  stands = false;
  used = false;
  inside = 0; // s left of his bath
  held = 0; // s he has stood at the cocoa stand without stepping out of its ring
  pink = 0; // s left he glows

  /** Whether it would help him now. */
  open(n: { cocoa: number; mugs: number }) {
    return this.stands && !this.used && n.cocoa < n.mugs;
  }

  step(n: Bather, dt: number) {
    const { wichtel: w } = n;
    if (!this.stands && n.chimney.lit && n.chimney.delivered === AFTER) this.build(n);
    this.pink = Math.max(0, this.pink - dt);
    if (pours(n.place.ground)) return this.pour(n, dt);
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
    if (this.inside === 0) this.refresh(n);
  }

  /** The stand's mug is ready once he has stood in its ring. */
  private pour(n: Bather, dt: number) {
    const { x, y } = n.wichtel;
    const there = this.open(n) && Math.hypot((x - this.x) / COUNTER, ((y - this.y) * 2) / COUNTER) <= 1;
    this.held = there ? this.held + dt : 0;
    if (this.held < POUR) return;
    this.held = 0;
    this.used = true;
    n.safe = Math.max(n.safe, FRESH);
    this.refresh(n);
  }

  private refresh(n: Bather) {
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
