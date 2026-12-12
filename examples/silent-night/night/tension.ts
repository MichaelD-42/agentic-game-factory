import type { General } from "./general";
import type { Night } from "./night";

export const NOTCHES = 5; // steps from calm to peak the music follows
export const RELIEF = 8; // s a delivery keeps the tension away
const NEAR = 90; // px: grumps this close press on him
const CROWD = 6; // of them are a full crowd: good play rarely lets more come near (roast, 2026-12-03)
const BUILD = 0.15; // tension gained a second, so a full build takes about 7 s
const EASE = 0.1; // tension lost a second once he gets away
const STANCES: Record<General["state"], number> = {
  asleep: 0,
  march: 0.6,
  telegraph: 1,
  charge: 1,
  open: 0,
  shout: 0.6,
};

/** How hard the night presses on the Wichtel: it builds slowly, and a delivery or a dizzy General releases it at once. */
export class Tension {
  private level = 0; // 0 to 1
  private relief = 0; // s left
  notch = 0; // 0 to NOTCHES

  get relieved() {
    return this.relief > 0;
  }

  step(n: Night, dt: number) {
    const { state } = n.general;
    this.relief = n.cheer > 0 ? RELIEF : Math.max(0, this.relief - dt);
    if (state !== "asleep") {
      this.level = STANCES[state];
      this.relief = state === "open" ? RELIEF : 0;
    } else if (this.relief > 0) this.level = 0;
    else this.level = Math.max(this.level - EASE * dt, Math.min(this.level + BUILD * dt, pressure(n)));
    const at = this.level * NOTCHES;
    if (at >= this.notch + 1 || at <= this.notch - 0.5) this.notch = Math.floor(at); // half a notch of slack, or a grump at the edge flickers the layers
  }
}

/** Grumps close by, cocoa lost and a gift on his back, 0 to 1. */
function pressure({ horde, wichtel: w, cocoa, mugs, chimney }: Night) {
  let near = 0;
  for (let i = 0; i < horde.x.length; i++)
    if (horde.grumpy(i) && Math.hypot(horde.x[i] - w.x, horde.y[i] - w.y) < NEAR) near++;
  const crowd = 0.6 * Math.min(1, near / CROWD);
  return Math.min(1, crowd + 0.4 * ((mugs - cocoa) / (mugs - 1)) + (chimney.carrying ? 0.3 : 0));
}
