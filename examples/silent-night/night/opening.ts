// What the balance sim's players meet in a night's first two minutes, test code only.
import type { Bot } from "./bot";
import { MAX } from "./horde";
import { COCOA, type Night } from "./night";

const MINUTE = 60; // s
const WIDE = 240; // px either side of the Wichtel the 480x270 view shows
const HIGH = 135; // and above and below him
const NEAR = 90; // px within which a grump is near him

export const median = (s: number[]) => [...s].sort((a, b) => a - b)[Math.floor(s.length / 2)];

/** The first two minutes of the nights watched, one entry a night. */
export class Opening {
  private readonly seen: number[][] = [[], []]; // by minute: the grumpy grumps in view, on average
  private readonly alone: number[][] = [[], []]; // by minute: the share of it with none near him
  private readonly lost: boolean[] = []; // whether the night cost a mug before 2:00

  /** `bot`, its night's opening noted as it plays. */
  watch(bot: Bot): Bot {
    const k = this.lost.push(false) - 1;
    const steps = [0, 0];
    const grumps = [0, 0];
    const none = [0, 0];
    return (n) => {
      const minute = Math.floor(n.clock / MINUTE);
      if (minute < 2) {
        const [inView, near] = about(n);
        steps[minute]++;
        grumps[minute] += inView;
        if (near === 0) none[minute]++;
        this.seen[minute][k] = grumps[minute] / steps[minute];
        this.alone[minute][k] = none[minute] / steps[minute];
        if (n.cocoa < COCOA) this.lost[k] = true;
      }
      return bot(n);
    };
  }

  /** The medians over the nights, minute 1 then minute 2, and the share of nights that cost a mug before 2:00. */
  get medians() {
    return {
      seen: this.seen.map(median),
      alone: this.alone.map(median),
      lost: this.lost.filter(Boolean).length / this.lost.length,
    };
  }
}

/** How many grumpy grumps the 480x270 view shows around him, and how many are within NEAR of him. */
function about({ wichtel: w, horde }: Night) {
  let inView = 0;
  let near = 0;
  for (let i = 0; i < MAX; i++) {
    if (!horde.grumpy(i)) continue;
    const dx = Math.abs(horde.x[i] - w.x);
    const dy = Math.abs(horde.y[i] - w.y);
    if (dx <= WIDE && dy <= HIGH) inView++;
    if (Math.hypot(dx, dy) <= NEAR) near++;
  }
  return [inView, near];
}
