import { CAROLER, type Horde } from "./horde";
import { CHOIRS, GROUP, singers } from "./carolers";
import { General, Notes } from "./general";
import type { Random } from "./random";
import type { Wichtel } from "./walk";

export const PACE = 25; // px/s he walks in
export const NEAR = 90; // px from the Wichtel he telegraphs
export const FAN = 5; // notes an attack sends
const SPREAD = 0.3; // rad between two notes of the fan: 27 px apart at 90 px, so a still Wichtel is hit
export const NOTE_SPEED = 120; // px/s a note flies: faster than he walks, so the telegraph is the warning
const NOTE_LIFE = 2; // s a note flies before it fades: 240 px, well past him
export const NOTE_SIZE = 3; // px: a note's body for hits
export const NOTES = 2 * FAN; // notes in the air at once: an attack's fan fades before the next
const CHOIR_GRUMP = 140; // grump points: a median 28 s picking cards at random, asleep on 21 of 80 skilled nights; 115 was 24 s and 14 of 80, 165 was 38 s and 32 of 80 (sim, 2026-12-09)
const JOIN = 3; // carolers who step out beside him as he attacks
const BESIDE = 22; // px from him they appear

/** Night 2's boss, a big caroler with a baton: he walks in, conducts a fan of notes at the Wichtel, and three carolers join him. */
export class Choirmaster extends General {
  override readonly name = "Choirmaster";
  override readonly called = "Choirmaster";
  override readonly art = "choir";
  protected override readonly pace = PACE;
  protected override readonly near = NEAR;
  override readonly notes = new Notes(NOTES);
  private readonly joined = new Int16Array(JOIN).fill(-1); // the slots his last carolers stepped into

  /** Touching him never costs cocoa: only his notes do. */
  override bumps(i: number) {
    return i !== this.slot;
  }

  override threatens() {
    return false;
  }

  override step(w: Wichtel, horde: Horde, dt: number) {
    super.step(w, horde, dt);
    const { x, y, vx, vy, life } = this.notes;
    for (let k = 0; k < NOTES; k++) {
      if (life[k] <= 0) continue;
      life[k] = Math.max(0, life[k] - dt);
      x[k] += vx[k] * dt;
      y[k] += vy[k] * dt;
    }
  }

  /** A note within reach of the Wichtel is spent on him: true once it lands. */
  override strike(w: Wichtel, body: number) {
    const { x, y, life } = this.notes;
    for (let k = 0; k < NOTES; k++) {
      if (life[k] <= 0 || Math.hypot(x[k] - w.x, y[k] - w.y) >= body + NOTE_SIZE) continue;
      life[k] = 0;
      this.hitX = x[k];
      this.hitY = y[k];
      return true;
    }
    return false;
  }

  /** He stands and conducts. */
  protected override charge() {}

  /** The fan leaves his baton along his aim, and three carolers step out beside him unless his last three still sing or two groups already do. */
  protected override attack(horde: Horde) {
    const { x, y, vx, vy, life } = this.notes;
    const hx = horde.x[this.slot];
    const hy = horde.y[this.slot];
    const aim = Math.atan2(this.aimY, this.aimX);
    for (let f = 0; f < FAN; f++) {
      const k = life.indexOf(0);
      if (k < 0) break;
      const a = aim + (f - (FAN - 1) / 2) * SPREAD;
      x[k] = hx;
      y[k] = hy;
      vx[k] = Math.cos(a) * NOTE_SPEED;
      vy[k] = Math.sin(a) * NOTE_SPEED;
      life[k] = NOTE_LIFE;
    }
    if (this.choirSings(horde) || singers(horde) > (CHOIRS - 1) * GROUP) return; // his own group counts as one of the two that may sing
    for (let j = 0; j < JOIN; j++) {
      const a = aim + Math.PI / 2 + (j * Math.PI) / (JOIN - 1); // from one side round behind him to the other
      this.joined[j] = horde.spawnAt(hx + Math.cos(a) * BESIDE, hy + Math.sin(a) * BESIDE, CAROLER);
    }
  }

  /** Whether one of the carolers who last joined him still sings; a slot a later caroler took counts too, which only delays his next group. */
  private choirSings(horde: Horde) {
    for (let j = 0; j < JOIN; j++) {
      const i = this.joined[j];
      if (i >= 0 && horde.kind[i] === CAROLER && horde.grumpy(i)) return true;
    }
    return false;
  }

  override wake(w: Wichtel, horde: Horde, ring: number, rand: Random) {
    super.wake(w, horde, ring, rand);
    if (this.slot >= 0) horde.full[this.slot] = horde.grump[this.slot] = CHOIR_GRUMP;
  }
}
