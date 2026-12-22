import { random, type Random } from "./random";
import type { Wichtel } from "./walk";

const BEYOND = 70; // px outside the view it lies, so nobody sees it appear
const LOST = 2.6; // rings from him it is out of reach: it lies ahead of him anew
const AHEAD = 1; // rad either side of his way
const TOUCH = 14; // px from his feet he picks it up

/** What a night hides: an ornament for the hut's tree, a part for the child's snowman. It lies in the snow near his way from
 * `first` s on, nothing points at it, and it waits until he finds it. No gain in the night, so the balance stays. */
export class Treasure {
  sought = false; // the scene asks for it while the hut lacks it
  lies = false;
  found = false;
  x = 0;
  y = 0;
  private readonly rand: Random; // its own, so it never changes what else the night draws

  private readonly first: number;

  constructor(seed: number, first: number) {
    this.first = first;
    this.rand = random(seed);
  }

  step(w: Wichtel, clock: number, ring: number) {
    if (!this.sought || this.found || clock < this.first) return;
    const d = Math.hypot(this.x - w.x, this.y - w.y);
    if (!this.lies || d > LOST * ring) this.hide(w, ring);
    else if (d < TOUCH) {
      this.found = true;
      this.lies = false;
    }
  }

  /** Ahead of where he walks, or anywhere round him while he stands. */
  private hide(w: Wichtel, ring: number) {
    const [vx, vy] = [w.x - w.prevX, w.y - w.prevY];
    const still = vx === 0 && vy === 0;
    const angle = still ? this.rand() * Math.PI * 2 : Math.atan2(vy, vx) + (this.rand() * 2 - 1) * AHEAD;
    this.x = w.x + Math.cos(angle) * (ring + BEYOND);
    this.y = w.y + Math.sin(angle) * (ring + BEYOND);
    this.lies = true;
  }
}
