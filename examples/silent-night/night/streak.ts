import type { Night } from "./night";

const LAPSE = 3; // s without a calmed grump that end a chain: a skilled night reaches 25 about four times, 50 twice, 100 every other night (sim, 2026-12-20)
export const MARKS = [25, 50, 100, 200, 400]; // smiles that burst
const CLIMB = 0.6; // s without a crumb that bring its note back to the bottom

/** The grumps calmed in a row, ended by a lost mug or LAPSE s without one, and the note the next crumb plays. */
export class Streak {
  count = 0;
  note = 0; // steps up the scale
  private still = 0; // s since the last calmed grump
  private quiet = Infinity; // s since the last crumb
  private cocoa = 0;
  private pacified = 0;
  private crumbs = 0;

  /** Takes in what `n` gained in the last `dt` s; returns the mark the chain just passed, or 0. */
  step(n: Pick<Night, "cocoa" | "pacified" | "crumbs">, dt: number) {
    const calmed = n.pacified - this.pacified;
    const bumped = n.cocoa < this.cocoa;
    this.still = calmed > 0 ? 0 : this.still + dt;
    if (bumped || this.still > LAPSE) this.count = 0;
    const was = this.count;
    if (!bumped) this.count += calmed;
    this.quiet += dt;
    if (n.crumbs > this.crumbs) {
      this.note = this.quiet < CLIMB ? this.note + 1 : 0;
      this.quiet = 0;
    }
    this.cocoa = n.cocoa;
    this.pacified = n.pacified;
    this.crumbs = n.crumbs;
    for (const mark of MARKS) if (was < mark && this.count >= mark) return mark;
    return 0;
  }
}
