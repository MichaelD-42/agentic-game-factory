// The enchanted forest's sneaky fir: it stands like any tree until he is near, wakes, and tiptoes after him.

import type { Way } from "./acts";

export const NEARBY = 90; // px from the Wichtel it wakes: inside his cookies' reach, outside a step
export const WAKE = 0.5; // s it opens its eyes and gets up on its toes: the warning
const BLINKS = 3.4; // s between two blinks as it stands: who looks closely finds it out
const SHUT = 0.35; // s its eyes show then

/** The part of the horde a fir's nap reads; `Horde` fits it, without this file importing horde.ts back. */
type Napping = Record<"act" | "flash", Float32Array>;

/** Whether sneaky fir i still stands like a tree. */
export const asleep = (h: Napping, i: number) => h.act[i] === 0;

/** Sneaky fir i's step: true while it stands or wakes, false once it walks. A hit wakes it from afar. */
export function lurk(h: Napping, i: number, { d }: Way, dt: number) {
  if (h.act[i] >= WAKE) return false;
  if (h.act[i] > 0 || d < NEARBY || h.flash[i] > 0) h.act[i] = Math.min(WAKE, h.act[i] + dt);
  return true;
}

/** Whether fir i, asleep, peeks at `time`, each at its own moment. */
export const peeks = (i: number, time: number) => (time + i * 1.3) % BLINKS < SHUT;
