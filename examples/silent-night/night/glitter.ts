import { GENERAL, MAX, type Horde } from "./horde";
import { calmBy, calmWithin, nearest, type Crumbs } from "./cookies";
import type { Wichtel } from "./walk";
import type { Tiers } from "./gifts";

const PULSE = 0.5; // s between the aura's sparkles landing
export const LIGHTS = 1.5; // the Northern lights' reach, times the aura's
const LIGHTS_PULSE = 0.4; // s between the Northern lights' pulses: calming faster
const AURA = 42; // px the aura reaches at tier 1: clear of his cap and of the grump pressing on him
const AURA_TIER = 6; // px more per tier
const CANE_FIRST = 0.5; // s after the pick to the first throw, so a new gift shows at once
const CANE_EVERY = 2.4; // s between canes at tier 1
const CANE_TIER = 0.3; // s less per tier
const FLIGHT = 1.2; // s out and back
const REACH = 100; // px the cane flies out: farther, its Candy whirl leaves the 1.5x to 2.5x evolution bar
const CANE_SIZE = 4; // px: the cane's body for hits; at 5 the Candy whirl calmed 2.8x the cane, past the 1.5x to 2.5x evolution bar
const CANE_POINTS = 7; // grump points a tier a cane takes from each grump it passes, once a flight

/** The aura's reach at a tier. */
export function auraReach(tier: number) {
  return AURA + (tier - 1) * AURA_TIER;
}

/** Glitter around the Wichtel: every pulse, grump points off each grump within reach: 3 at tier 1, 2 more a tier; the
 * Northern lights reach farther and pulse faster. */
export class Aura {
  wait = PULSE;
  private readonly flashes = new Float32Array(MAX); // each grump's hit flash before a pulse

  step(w: Wichtel, horde: Horde, crumbs: Crumbs, t: Tiers, dt: number) {
    if (t.aura === 0) return 0;
    this.wait -= dt;
    if (this.wait > 0) return 0;
    const lights = t.lights > 0;
    this.wait += lights ? LIGHTS_PULSE : PULSE;
    this.flashes.set(horde.flash);
    const reach = auraReach(t.aura) * w.far * (lights ? LIGHTS : 1);
    const calmed = calmWithin(horde, crumbs, w, reach, 1 + 2 * t.aura);
    for (let i = 0; lights && i < MAX; i++) if (horde.kind[i] !== GENERAL) horde.flash[i] = this.flashes[i]; // their wide pulses turned the whole crowd white
    return calmed;
  }
}

export const CANES = 2; // canes the Candy whirl circles him with
const ORBIT = 2.2; // rad/s the Candy whirl's canes turn round him: at 1.5 only 1.3x the cane round a walking player, under the 1.5x floor
const WHIRL = 3.6; // s a whirling cane takes out and back

/** One candy cane: flies out at the nearest grump (or the way he faces) and back to him, taking points off each it passes;
 * the Candy whirl's two fly out and back without a pause while they turn round him. */
export class Cane {
  out = -1; // s into its flight, or into the whirl; -1 while it is home
  whirling = false; // the Candy whirl runs: from the plain cane's return, so a cane in flight never jumps
  readonly x = new Float64Array(CANES); // each cane's spot; the first is the plain cane's
  readonly y = new Float64Array(CANES);
  private dx = 1;
  private dy = 0;
  private wait = CANE_FIRST;
  private readonly hit = new Uint8Array(MAX * CANES); // Humbugs each cane's flight already passed

  step(w: Wichtel, horde: Horde, crumbs: Crumbs, t: Tiers, dt: number) {
    if (t.cane === 0) return 0;
    if (t.whirl > 0 && this.out < 0 && !this.whirling) {
      this.whirling = true;
      this.hit.fill(0);
    }
    if (this.whirling) return this.whirl(w, horde, crumbs, CANE_POINTS * t.cane, dt);
    if (this.out < 0) {
      this.wait -= dt;
      if (this.wait <= 0) this.launch(w, horde);
      return 0;
    }
    this.out += dt;
    if (this.out >= FLIGHT) {
      this.out = -1;
      this.wait = CANE_EVERY - (t.cane - 1) * CANE_TIER;
      return 0;
    }
    const along = Math.sin((Math.PI * this.out) / FLIGHT) * REACH * w.far; // out and back, slowing at the turn
    this.x[0] = w.x + this.dx * along;
    this.y[0] = w.y + this.dy * along;
    return this.pass(0, horde, crumbs, CANE_POINTS * t.cane);
  }

  /** The Candy whirl: each cane out and back every WHIRL s, turning round him, opposite each other. */
  private whirl(w: Wichtel, horde: Horde, crumbs: Crumbs, points: number, dt: number) {
    const flight = Math.floor(Math.max(this.out, 0) / WHIRL);
    this.out = Math.max(this.out, 0) + dt;
    if (Math.floor(this.out / WHIRL) !== flight) this.hit.fill(0);
    const along = Math.sin((Math.PI * (this.out % WHIRL)) / WHIRL) * REACH * w.far;
    let calmed = 0;
    for (let k = 0; k < CANES; k++) {
      const angle = ORBIT * this.out + (k * Math.PI * 2) / CANES;
      this.x[k] = w.x + Math.cos(angle) * along;
      this.y[k] = w.y + Math.sin(angle) * along;
      calmed += this.pass(k, horde, crumbs, points);
    }
    return calmed;
  }

  /** Cane k calms each grump it reaches, once a flight. */
  private pass(k: number, horde: Horde, crumbs: Crumbs, points: number) {
    let calmed = 0;
    for (let i = 0; i < MAX; i++) {
      const h = k * MAX + i;
      if (!horde.grumpy(i)) {
        this.hit[h] = 0; // a slot freed and refilled mid-flight holds a new grump
        continue;
      }
      if (this.hit[h]) continue;
      if (Math.hypot(horde.x[i] - this.x[k], horde.y[i] - this.y[k]) >= CANE_SIZE + horde.radius(i)) continue;
      this.hit[h] = 1;
      calmed += calmBy(horde, crumbs, i, points);
    }
    return calmed;
  }

  private launch(w: Wichtel, horde: Horde) {
    const i = nearest(w, horde);
    const d = i < 0 ? 0 : Math.hypot(horde.x[i] - w.x, horde.y[i] - w.y);
    this.dx = d > 0 ? (horde.x[i] - w.x) / d : w.facing;
    this.dy = d > 0 ? (horde.y[i] - w.y) / d : 0;
    this.out = 0;
    this.x[0] = w.x;
    this.y[0] = w.y;
    this.hit.fill(0);
  }
}
