import { GENERAL, MARCH, type Horde } from "./horde";
import { Lobs } from "./lobs";
import type { Random } from "./random";
import type { Wichtel } from "./walk";

export const NEAR = 100; // px from the Wichtel he stops marching and telegraphs: near enough that the charge hits one who stands still
export const FLAT = 1.3; // how much more a px up or down counts towards NEAR: the view is wider than tall, and his hat must stay below the clock
export const TELEGRAPH = 1; // s he stands, flashing, his aim on the Wichtel
export const CHARGE = 0.6; // s he dashes along that aim: 96 px, so he ends within cookie range (roast)
export const DASH = 160; // px/s: faster than the Wichtel walks, so the telegraph is the warning to step aside
export const OPEN = 2; // s he stands dizzy after a charge, harmless to touch

/** Notes in flight: a fixed pool in typed arrays, so a step allocates nothing. */
export class Notes {
  readonly x: Float32Array;
  readonly y: Float32Array;
  readonly vx: Float32Array;
  readonly vy: Float32Array;
  readonly life: Float32Array; // s left in the air; 0 is a free slot
  constructor(size: number) {
    this.x = new Float32Array(size);
    this.y = new Float32Array(size);
    this.vx = new Float32Array(size);
    this.vy = new Float32Array(size);
    this.life = new Float32Array(size);
  }
}

/** A boss's stances; "charge" is his attack, the only one that costs cocoa. */
export type Stance = "asleep" | "march" | "telegraph" | "charge" | "open";
const NEXT: Record<"telegraph" | "charge" | "open", [Stance, number]> = {
  telegraph: ["charge", CHARGE],
  charge: ["open", OPEN],
  open: ["march", 0],
}; // each timed stance's successor and its length

/** The Grumpy General: one slot of the horde, so every gift aims at him; this moves him through his fixed pattern.
 * Every night's boss is one, with its own pace, reach and attack. */
export class General {
  readonly name: string = "Grumpy General"; // on his bar and in the shout as he wakes
  readonly called: string = "General"; // on the end screens: "the General smiles"
  readonly art: string = "general"; // his textures' key prefix
  protected readonly pace: number = MARCH; // px/s he marches in
  protected readonly near: number = NEAR; // px from the Wichtel he telegraphs
  readonly dash: number = DASH; // px/s his charge moves him
  slot = -1; // his horde slot once awake
  state: Stance = "asleep";
  time = 0; // s left in this state
  aimX = 0; // the attack's line: on the Wichtel until it starts
  aimY = 0;
  hitX = 0; // where the last thing `strike` landed came from, so the bump shoves the Wichtel away from it
  hitY = 0;
  readonly notes = new Notes(0); // what he sends flying; the General sends nothing
  readonly sent: string = "note"; // the texture of what `notes` holds
  readonly lobs = new Lobs(0, 0, 0); // what he lobs at a spot; the General lobs nothing

  /** Only a charging General costs cocoa; every other grump always does. */
  bumps(i: number) {
    return i !== this.slot || this.state === "charge";
  }

  /** Whether his body will cost cocoa now or once his telegraph ends, so a player steps aside. */
  threatens() {
    return this.state === "telegraph" || this.state === "charge";
  }

  /** Whether something he sent off, apart from himself, reaches the Wichtel now; the General sends nothing. */
  strike(_w: Wichtel, _body: number) {
    return false;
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
      this.approach(horde, dx / d, dy / d, dt);
      if (Math.hypot(dx, dy * FLAT) >= this.near) return;
      this.state = "telegraph";
      this.time = TELEGRAPH;
      this.warn(w, horde);
      return;
    }
    if (this.state === "charge") this.charge(horde, dt);
    this.time -= dt;
    if (this.time > 1e-6) return; // summed 1/60 steps land a hair off zero
    const [next, time] = NEXT[this.state];
    this.state = next;
    this.time = time;
    if (next === "charge") this.attack(horde);
  }

  /** One step of his march along (ux, uy), the way to the Wichtel: the General marches straight at him. */
  protected approach(horde: Horde, ux: number, uy: number, dt: number) {
    horde.x[this.slot] += ux * this.pace * dt;
    horde.y[this.slot] += uy * this.pace * dt;
  }

  /** What his telegraph starts with; the General only stomps. */
  protected warn(_w: Wichtel, _horde: Horde) {}

  /** One step of his attack: the General dashes along his aim. */
  protected charge(horde: Horde, dt: number) {
    horde.x[this.slot] += this.aimX * this.dash * dt;
    horde.y[this.slot] += this.aimY * this.dash * dt;
  }

  /** What his attack starts with; the General just runs. */
  protected attack(_horde: Horde) {}

  /** He appears on the ring and starts marching in. */
  wake(w: Wichtel, horde: Horde, ring: number, rand: Random) {
    this.slot = horde.spawn(w.x, w.y, ring, rand, GENERAL);
    if (this.slot < 0) return; // a full pool: he wakes on a later step
    this.state = "march";
    this.time = 0;
  }
}
