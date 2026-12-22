import { random, type Random } from "./random";
import type { Wichtel } from "./walk";

export const DELIVERIES = 4; // the night's deliveries; the boss comes after them
export const HOLD = 2; // s the Wichtel stands in a lit chimney to deliver
export const FIRST = 15; // s into the night the first chimney lights; each next GAP s after the last lit, or at once if that has passed
export const GAP = [45, 75]; // s, drawn per house, so the boss wakes earlier or later each night, not always at 3:31
const TOSS = 0.4; // s before the delivery the gift flies from his back into the chimney
export const SPREAD = 40; // px beyond the Humbugs' ring, just outside the view, a chimney may light
const APART = 110; // px a new house and its sleigh keep from every delivered house
const TURN = Math.PI / 4; // rad they swing round him at a time until they do
export const REACH = 40; // px: the ring round the door he stands in, this wide each way and half as tall: almost all of the light on the snow
export const DOOR = 10; // px of it, no belt runs under
export const GRAB = 10; // px from the crashed sleigh he picks up its gift

/** The night's one lit chimney, the crashed sleigh whose gift goes down it, and how far its delivery got. */
export class Chimney {
  x = 0;
  y = 0;
  readonly doneX = new Float64Array(DELIVERIES); // the houses delivered to, in order: they stay standing
  readonly doneY = new Float64Array(DELIVERIES);
  sleighX = 0;
  sleighY = 0;
  carrying = false; // he has the sleigh's gift on his back; only then can he deliver
  first = false; // a new player's very first gift, still to be picked up: no more grumps come until then
  lit = false;
  held = 0; // s he has stood in it with the gift without stepping out
  private next = FIRST; // s into the night the next chimney lights
  private readonly gaps: Random; // its own stream, so the gaps never change where the night's grumps and houses fall

  constructor(seed = 1) {
    this.gaps = random(seed ^ 0x9e3779b9);
  }

  /** Where he walks next: the sleigh until he carries its gift, then the chimney. */
  get goalX() {
    return this.carrying ? this.x : this.sleighX;
  }

  get goalY() {
    return this.carrying ? this.y : this.sleighY;
  }
  delivered = 0;

  /** How far the gift has flown into the chimney, 0 to 1. */
  get tossed() {
    return this.carrying ? Math.max(0, 1 - (HOLD - this.held) / TOSS) : 0;
  }

  step(w: Wichtel, clock: number, ring: number, rand: Random, dt: number) {
    if (!this.lit) {
      if (this.delivered < DELIVERIES && clock >= this.next) this.light(w, ring, rand);
      return;
    }
    if (!this.carrying) this.carrying = Math.hypot(w.x - this.sleighX, w.y - this.sleighY) < GRAB;
    if (this.carrying) this.first = false;
    const inside = this.carrying && Math.hypot((w.x - this.x) / REACH, ((w.y - this.y) * 2) / REACH) <= 1;
    this.held = inside ? this.held + dt : 0;
    if (this.held < HOLD) return;
    this.doneX[this.delivered] = this.x;
    this.doneY[this.delivered] = this.y;
    this.delivered++;
    this.lit = false;
    this.carrying = false;
  }

  /** px from (x, y) to the nearest delivered house. */
  clearance(x: number, y: number) {
    let d = Infinity;
    for (let k = 0; k < this.delivered; k++)
      d = Math.min(d, Math.hypot(x - this.doneX[k], y - this.doneY[k]));
    return d;
  }

  private light(w: Wichtel, ring: number, rand: Random) {
    let angle = rand() * Math.PI * 2;
    const d = ring + rand() * SPREAD;
    const far = ring + rand() * SPREAD; // the sleigh: half a turn round from the hut
    for (let turns = 0; turns < 8; turns++, angle += TURN) {
      this.x = w.x + Math.cos(angle) * d;
      this.y = w.y + Math.sin(angle) * d;
      this.sleighX = w.x - Math.cos(angle) * far;
      this.sleighY = w.y - Math.sin(angle) * far;
      if (Math.min(this.clearance(this.x, this.y), this.clearance(this.sleighX, this.sleighY)) >= APART)
        break;
    }
    this.lit = true;
    this.held = 0;
    this.next += GAP[0] + this.gaps() * (GAP[1] - GAP[0]);
  }
}

/** A hut just lit steps down off any belt round its door: a belt carried him out of its delivery ring, and 72 % of such nights were
 * lost against 30 % (sim, 2026-12-10). */
export function offBelts(c: Chimney, belt: (x: number, y: number) => number) {
  while (
    belt(c.x, c.y - DOOR / 2) !== 0 ||
    belt(c.x, c.y + DOOR / 2) !== 0 ||
    belt(c.x - DOOR, c.y) !== 0 ||
    belt(c.x + DOOR, c.y) !== 0
  )
    c.y += DOOR / 2;
}
