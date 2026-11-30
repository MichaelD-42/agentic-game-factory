import type { Random } from "./random";
import type { Wichtel } from "./walk";

export const DELIVERIES = 4; // the night's deliveries; the boss comes after them
export const HOLD = 2; // s the Wichtel stands in a lit chimney to deliver
export const FIRST = 15; // s into the night the first chimney lights; each next a minute later, or at once if that has passed
export const SPREAD = 40; // px beyond the Humbugs' ring, just outside the view, a chimney may light
export const REACH = 10; // px: the ring in front of the door he stands in, this wide each way and half as tall

/** The night's one lit chimney and how far its delivery got. */
export class Chimney {
  x = 0;
  y = 0;
  lit = false;
  held = 0; // s he has stood in it without stepping out
  delivered = 0;

  step(w: Wichtel, clock: number, ring: number, rand: Random, dt: number) {
    if (!this.lit) {
      if (this.delivered < DELIVERIES && clock >= FIRST + this.delivered * 60) this.light(w, ring, rand);
      return;
    }
    const inside = Math.hypot((w.x - this.x) / REACH, ((w.y - this.y) * 2) / REACH) <= 1;
    this.held = inside ? this.held + dt : 0;
    if (this.held < HOLD) return;
    this.delivered++;
    this.lit = false;
  }

  private light(w: Wichtel, ring: number, rand: Random) {
    const angle = rand() * Math.PI * 2;
    const d = ring + rand() * SPREAD;
    this.x = w.x + Math.cos(angle) * d;
    this.y = w.y + Math.sin(angle) * d;
    this.lit = true;
    this.held = 0;
  }
}
