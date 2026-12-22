import { GENERAL, MARCH, type Horde } from "./horde";
import type { Avalanche } from "./avalanche";
import type { Dough } from "./dough";
import type { Roots } from "./roots";
import { Lobs } from "./lobs";
import type { Random } from "./random";
import type { Wichtel } from "./walk";

export const NEAR = 120; // px from the Wichtel he stops marching and telegraphs: near enough that the charge hits one who stands still, far enough to see it coming
export const FLAT = 1.3; // how much more a px up or down counts towards NEAR: the view is wider than tall, and his hat must stay below the clock
export const TELEGRAPH = 1; // s he stands, flashing, his aim on the Wichtel
export const CHARGE = 0.75; // s he dashes along that aim: 120 px, so he ends within cookie range (roast)
export const DASH = 160; // px/s: faster than the Wichtel walks, so the telegraph is the warning to step aside
export const FIGHT = 20; // s a boss's bar takes to empty at the fastest, evenly: gift cards melted the General in a median 10 s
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

  /** Every note in the air flies on `dt` s. */
  fly(dt: number) {
    const { x, y, vx, vy, life } = this;
    for (let k = 0; k < life.length; k++) {
      if (life[k] <= 0) continue;
      life[k] = Math.max(0, life[k] - dt);
      x[k] += vx[k] * dt;
      y[k] += vy[k] * dt;
    }
  }

  /** The first note in the air within `reach` px of (px, py), spent on what it hit; -1 for none. */
  hit(px: number, py: number, reach: number) {
    const { x, y, life } = this;
    for (let k = 0; k < life.length; k++) {
      if (life[k] <= 0 || Math.hypot(x[k] - px, y[k] - py) >= reach) continue;
      life[k] = 0;
      return k;
    }
    return -1;
  }
}

/** A boss's stances; "charge" is his attack, the only one that costs cocoa; the King "shout"s between his phases. */
export type Stance = "asleep" | "march" | "telegraph" | "charge" | "open" | "shout";
const NEXT: Record<Exclude<Stance, "asleep" | "march">, [Stance, number]> = {
  telegraph: ["charge", CHARGE],
  charge: ["open", OPEN],
  open: ["march", 0],
  shout: ["march", 0],
}; // each timed stance's successor and its length

/** The Grumpy General: one slot of the horde, so every gift aims at him; this moves him through his fixed pattern.
 * Every night's boss is one, with its own pace, reach and attack. */
export class General {
  readonly name: string = "Grumpy General"; // on his bar and in the shout as he wakes
  readonly called: string = "General"; // on the end screens: "the General smiles"
  readonly art: string = "general"; // his textures' key prefix
  readonly width: number = 28; // px his body stands wide, and tall: hits, bumps and the edge arrow read them
  readonly height: number = 44;
  protected readonly pace: number = MARCH; // px/s he marches in
  protected readonly near: number = NEAR; // px from the Wichtel he telegraphs
  protected readonly fight: number = FIGHT; // s his bar lasts at the least
  protected awake = 0; // s since he woke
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
  readonly lump: string = "snowball"; // the texture of what `lobs` holds
  readonly dough?: Dough; // what lies where they landed, sticky: only the Baker's
  readonly roots?: Roots; // what comes up out of the snow: only the Fir's
  readonly avalanche?: Avalanche; // what he shakes loose: only the Yeti's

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

  /** Whether a big snowball he lobbed landed on the Wichtel this step: spent on him, and the bump shoves him away from it. */
  protected lobbed(w: Wichtel, body: number) {
    if (!this.lobs.strike(w, body)) return false;
    this.hitX = this.lobs.hitX;
    this.hitY = this.lobs.hitY;
    return true;
  }

  /** Whether one of his notes reached the Wichtel, within `reach` px: spent on him, and the bump shoves him away from it. */
  protected reached(w: Wichtel, reach: number) {
    const k = this.notes.hit(w.x, w.y, reach);
    if (k < 0) return false;
    this.hitX = this.notes.x[k];
    this.hitY = this.notes.y[k];
    return true;
  }

  /** Pacified: the night is won. */
  pacified(horde: Horde) {
    return this.slot >= 0 && !horde.grumpy(this.slot);
  }

  step(w: Wichtel, horde: Horde, dt: number) {
    const i = this.slot;
    horde.dizzy = this.state === "open" ? i : -1;
    if (this.state === "asleep" || !horde.grumpy(i)) return;
    this.awake += dt;
    horde.least = Math.max(0, Math.ceil(horde.full[i] * (1 - this.awake / this.fight)));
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
    horde.mellow();
    horde.big = this.width / 2;
    this.state = "march";
    this.time = 0;
  }
}
