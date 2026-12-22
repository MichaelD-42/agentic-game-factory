import { MAX, type Horde } from "./horde";
import { TOP, type Tiers } from "./gifts";
import { calmBy, calmQuietly, type Crumbs } from "./cookies";
import type { Wichtel } from "./walk";

const FIRST = 0.5; // s after the pick to the first gallop, so a new gift shows at once
export const EVERY = 6; // s between gallops at tier 1
export const FASTEST = 2.8; // s between gallops at tier 5: at 2.5 he slept 7 of 20 full-Workshop nights
const SPEED = 480; // px/s: across the 480 px view in a second
const SIZE = 13; // px either side of its line it calms, as wide as it is drawn
const BESIDE = 40; // px from the Wichtel it stops, its muzzle at his shoulder
export const HALT = 0.3; // s it stands by him, so one sees whose friend it is
export const ABREAST = 44; // px between the Reindeer herd's lines
const POINTS = 14; // grump points it takes from each grump in its path, once a charge, and MORE a tier; it calms none on its way in, or it was three times any other gift round a walking player
const MORE = 2;
const HEADINGS = 32; // ways out it weighs up

/** Reindeer: every 6 s at tier 1, more often each tier, one gallops to the Wichtel's side, stops, and charges away from him to where
 * most grumps stand, calming every one in its path; the Reindeer herd gallops three abreast. */
export class Reindeer {
  runs = 0; // gallops this night
  out = -1; // s into its gallop, in, halt and charge; -1 while none runs
  x = 0;
  y = 0;
  dx = 1; // the way it gallops, a unit vector
  dy = 0;
  halt = 0; // s it still stands by him
  charging = false; // on its way out
  side = 0; // 1 while a herd gallops, its others ABREAST either side of this line
  private left = 0; // px of the charge still to go
  private wait = FIRST;
  private readonly hit = new Uint8Array(MAX); // grumps this charge already passed

  private readonly ring: number; // px from the Wichtel to just past the view's edge, as the Humbugs' ring

  constructor(ring: number) {
    this.ring = ring;
  }

  step(w: Wichtel, horde: Horde, crumbs: Crumbs, t: Tiers, dt: number) {
    if (t.reindeer === 0) return 0;
    this.wait -= dt;
    if (this.wait <= 0 && this.out < 0) this.launch(w, horde, t);
    if (this.out < 0) return 0;
    this.out += dt;
    if (!this.charging) {
      this.come(w, horde, dt);
      return 0;
    }
    this.go(dt);
    this.left -= SPEED * dt;
    if (this.left > 0) return this.calm(w, horde, crumbs, POINTS + MORE * t.reindeer);
    this.out = -1;
    return 0;
  }

  private go(dt: number) {
    this.x += this.dx * SPEED * dt;
    this.y += this.dy * SPEED * dt;
  }

  /** Every grump the charge touches, once. */
  private calm(w: Wichtel, horde: Horde, crumbs: Crumbs, points: number) {
    let calmed = 0;
    for (let i = 0; i < MAX; i++) {
      if (!horde.grumpy(i)) {
        this.hit[i] = 0; // a slot freed and refilled mid-gallop holds a new grump
        continue;
      }
      const near = SIZE * w.far + horde.radius(i);
      const across = this.across(i, horde);
      const d = Math.hypot(
        this.along(i, horde),
        this.side > 0 ? Math.min(across, Math.abs(across - ABREAST)) : across,
      );
      if (this.hit[i] || d >= near) continue;
      this.hit[i] = 1;
      // a herd's others in quiet: three lines of white hid the crowd
      calmed += across < near ? calmBy(horde, crumbs, i, points) : calmQuietly(horde, crumbs, i, points);
    }
    return calmed;
  }

  private along(i: number, horde: Horde) {
    return (horde.x[i] - this.x) * this.dx + (horde.y[i] - this.y) * this.dy;
  }

  private across(i: number, horde: Horde) {
    return Math.abs((horde.x[i] - this.x) * this.dy - (horde.y[i] - this.y) * this.dx);
  }

  /** From past the view's edge, behind the way it would charge now, so it seldom turns on the spot. */
  private launch(w: Wichtel, horde: Horde, t: Tiers) {
    this.side = t.herd;
    this.wait += EVERY - ((EVERY - FASTEST) * (t.reindeer - 1)) / (TOP - 1);
    this.x = w.x;
    this.y = w.y;
    this.aim(horde, w.far);
    this.x = w.x - this.dx * this.ring;
    this.y = w.y - this.dy * this.ring;
    this.out = 0;
    this.charging = false;
    this.runs++;
    this.hit.fill(0);
  }

  /** Heads for the Wichtel, who may walk on, stops beside him, and charges once it has stood there. */
  private come(w: Wichtel, horde: Horde, dt: number) {
    if (this.halt > 0) {
      this.halt -= dt;
      if (this.halt > 0) return;
      this.aim(horde, w.far);
      this.charging = true;
      this.left = this.ring + BESIDE;
      return;
    }
    const d = Math.hypot(w.x - this.x, w.y - this.y);
    if (d <= BESIDE + SPEED * dt) {
      this.halt = HALT;
      return;
    }
    this.dx = (w.x - this.x) / d;
    this.dy = (w.y - this.y) / d;
    this.go(dt);
  }

  /** Turns to the dizzy boss, else the heading that passes most grumps, near ones counting up to twice; it keeps its way with none about. */
  private aim(horde: Horde, far: number) {
    const g = horde.dizzy;
    let most = 0;
    let { dx, dy } = this;
    if (g >= 0 && horde.grumpy(g)) {
      const d = Math.hypot(horde.x[g] - this.x, horde.y[g] - this.y) || 1;
      this.dx = (horde.x[g] - this.x) / d;
      this.dy = (horde.y[g] - this.y) / d;
      return;
    }
    for (let k = 0; k < HEADINGS; k++) {
      this.dx = Math.cos((k * 2 * Math.PI) / HEADINGS);
      this.dy = Math.sin((k * 2 * Math.PI) / HEADINGS);
      const worth = this.worth(horde, far);
      if (worth <= most) continue;
      most = worth;
      dx = this.dx;
      dy = this.dy;
    }
    this.dx = dx;
    this.dy = dy;
  }

  private worth(horde: Horde, far: number) {
    let worth = 0;
    for (let i = 0; i < MAX; i++) {
      if (!horde.grumpy(i)) continue;
      const along = this.along(i, horde);
      if (along > 0 && along < this.ring && this.across(i, horde) < SIZE * far + horde.radius(i))
        worth += 2 - along / this.ring;
    }
    return worth;
  }
}
