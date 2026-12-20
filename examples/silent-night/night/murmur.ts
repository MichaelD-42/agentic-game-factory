import { GENERAL, MAX } from "./horde";
import type { Night } from "./night";
import { play } from "./sound";

const NEAR = 170; // px: only a grump in view mutters
const REST = [4, 9] as const; // s between two mutters: oftener they nag

/** Now and then one grump near the Wichtel mutters, from where it stands; looks and rules stay out of it. */
export class Murmur {
  private next: number = REST[0];
  private from = 0; // the slot the search starts at, so no grump has the word

  step({ horde, wichtel: w, general, won, asleep }: Night, time: number) {
    if (time < this.next || won || asleep || general.state === "telegraph" || general.state === "charge")
      return;
    for (let k = 0; k < MAX; k++) {
      const i = (this.from + k) % MAX;
      if (!horde.grumpy(i) || horde.kind[i] === GENERAL) continue;
      const dx = horde.x[i] - w.x;
      if (Math.hypot(dx, horde.y[i] - w.y) > NEAR) continue;
      play("grumble", 0, dx);
      this.from = i + 1;
      this.next = time + REST[0] + Math.random() * (REST[1] - REST[0]);
      return;
    }
  }
}
