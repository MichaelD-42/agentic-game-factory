import { GENERAL, MARCH, type Horde } from "./horde";
import type { Random } from "./random";
import type { Wichtel } from "./walk";

export const NEAR = 100; // px from the Wichtel he stops marching and telegraphs: near enough that the charge hits one who stands still
export const FLAT = 1.3; // how much more a px up or down counts towards NEAR: the view is wider than tall, and his hat must stay below the clock
export const TELEGRAPH = 1; // s he stands, flashing, his aim on the Wichtel
export const CHARGE = 0.6; // s he dashes along that aim: 96 px, so he ends within cookie range (roast)
export const DASH = 160; // px/s: faster than the Wichtel walks, so the telegraph is the warning to step aside
export const OPEN = 2; // s he stands dizzy after a charge, harmless to touch

export type Stance = "asleep" | "march" | "telegraph" | "charge" | "open";
const NEXT: Record<"telegraph" | "charge" | "open", [Stance, number]> = {
  telegraph: ["charge", CHARGE],
  charge: ["open", OPEN],
  open: ["march", 0],
}; // each timed stance's successor and its length

/** The Grumpy General: one slot of the horde, so every gift aims at him; this moves him through his fixed pattern. */
export class General {
  slot = -1; // his horde slot once awake
  state: Stance = "asleep";
  time = 0; // s left in this state
  aimX = 0; // the charge's line: on the Wichtel until he starts to run
  aimY = 0;

  /** Only a charging General costs cocoa; every other grump always does. */
  bumps(i: number) {
    return i !== this.slot || this.state === "charge";
  }

  /** Pacified: the night is won. */
  pacified(horde: Horde) {
    return this.slot >= 0 && !horde.grumpy(this.slot);
  }

  step(w: Wichtel, horde: Horde, dt: number) {
    const i = this.slot;
    horde.dizzy = this.state === "open" ? i : -1;
    if (this.state === "asleep" || !horde.grumpy(i)) return;
    const dx = w.x - horde.x[i];
    const dy = w.y - horde.y[i];
    const d = Math.hypot(dx, dy) || 1;
    if (this.state !== "charge") {
      this.aimX = dx / d;
      this.aimY = dy / d;
    }
    if (this.state === "march") {
      horde.x[i] += (dx / d) * MARCH * dt;
      horde.y[i] += (dy / d) * MARCH * dt;
      if (Math.hypot(dx, dy * FLAT) >= NEAR) return;
      this.state = "telegraph";
      this.time = TELEGRAPH;
      return;
    }
    if (this.state === "charge") {
      horde.x[i] += this.aimX * DASH * dt;
      horde.y[i] += this.aimY * DASH * dt;
    }
    this.time -= dt;
    if (this.time > 1e-6) return; // summed 1/60 steps land a hair off zero
    const [next, time] = NEXT[this.state];
    this.state = next;
    this.time = time;
  }

  /** He appears on the ring and starts marching in. */
  wake(w: Wichtel, horde: Horde, ring: number, rand: Random) {
    this.slot = horde.spawn(w.x, w.y, ring, rand, GENERAL);
    if (this.slot < 0) return; // a full pool: he wakes on a later step
    this.state = "march";
    this.time = 0;
  }
}
