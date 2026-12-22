import { GENERAL, MAX, NUTCRACKER, rooted, type Horde } from "./horde";
import { calmBy, calmQuietly, type Crumbs } from "./cookies";
import { TOP, type Tiers } from "./gifts";
import type { Wichtel } from "./walk";

const FIRST = 0.5; // s after the pick to the first ring, so a new gift shows at once
const EVERY = 1.5; // s between rings
export const REACH = 54; // px around the Wichtel a ring reaches at tier 1
const REACH_TIER = 4.5; // px more per tier, as the aura's: at a flat 40 px, a player who took the bells whenever offered slept on 27 of 40 replayed village nights, with 8 px a tier on 8 (sim, 2026-12-08)
const PUSH = 15; // px a ring pushes each grump in it back
const POINTS = 4; // grump points a tier a ring takes from each grump in it, less one: its first reach is wide
export const SLEIGH = 1.5; // the Sleigh bells' ring, times the bells'
const SLEIGH_PUSH = 24; // px the Sleigh bells push

export const CHIMES = Array.from({ length: TOP }, (_, k) => `chime-${k + 1}`); // the ring's texture by tier, made once

/** The ring's reach at a tier. */
export function bellsReach(tier: number) {
  return REACH + (tier - 1) * REACH_TIER;
}

/** Eetu's jingle bells: every ring pushes the grumps near the Wichtel back and takes grump points off each; the Sleigh bells
 * ring wider and push farther. */
export class Bells {
  since = Infinity; // s since the last ring, for drawing it
  private wait = FIRST;

  step(w: Wichtel, horde: Horde, crumbs: Crumbs, t: Tiers, dt: number) {
    if (t.bells === 0) return 0;
    this.since += dt;
    this.wait -= dt;
    if (this.wait > 0) return 0;
    this.wait += EVERY;
    this.since = 0;
    return this.ring(w, horde, crumbs, t);
  }

  /** One ring: every grump in reach is calmed some and, but for a boss or a nutcracker, pushed back. */
  private ring(w: Wichtel, horde: Horde, crumbs: Crumbs, t: Tiers) {
    const sleigh = t.sleigh > 0;
    const reach = bellsReach(t.bells) * w.far * (sleigh ? SLEIGH : 1);
    const push = sleigh ? SLEIGH_PUSH : PUSH;
    const calm = sleigh ? calmQuietly : calmBy; // its wide ring turned the whole crowd white
    let calmed = 0;
    for (let i = 0; i < MAX; i++) {
      if (!horde.grumpy(i)) continue;
      const dx = horde.x[i] - w.x;
      const dy = horde.y[i] - w.y;
      const d = Math.hypot(dx, dy);
      if (d >= reach + horde.radius(i)) continue;
      if (horde.kind[i] !== GENERAL && horde.kind[i] !== NUTCRACKER && !rooted(horde.kind[i])) {
        // a boss, a train and a nutcracker row keep their line, as a bump never shoves them
        horde.x[i] += d > 0 ? (dx / d) * push : push;
        horde.y[i] += d > 0 ? (dy / d) * push : 0;
      }
      calmed += calm(horde, crumbs, i, POINTS * t.bells - 1);
    }
    return calmed;
  }
}
