// The Christmas market's toffee apple: it stops, wobbles over its red line, rolls along it and straight back again.

import { glide, type Acting, type Way } from "./acts";

export const HALT = 120; // px from the Wichtel it stops
export const WOBBLE = 0.8; // s it wobbles: the warning
export const ROLL = 1.3; // s it rolls each way
export const ROLLS = 150; // px/s: he steps aside, he cannot outrun it
export const TURN = 0.35; // s it lies at the far end
const LIE = 1.2; // s it lies dizzy once it is back
const BACK = WOBBLE + ROLL + TURN; // s into its act it starts back

/** Apple i's step, as a charger's `dash`: it aims where the Wichtel stands as it stops. False while it only walks in. */
export function roll(h: Acting, i: number, { ux, uy, d }: Way, dt: number) {
  if (h.act[i] === 0) {
    if (d > HALT) return false;
    h.vx[i] = ux * ROLLS;
    h.vy[i] = uy * ROLLS;
  }
  const act = h.act[i] + dt;
  glide(h, i, rolled(act) - rolled(h.act[i]));
  h.act[i] = act >= BACK + ROLL + LIE ? 0 : act;
  return true;
}

/** s of its line apple `act` s into its act has behind it: up to ROLL, and down to 0 as it comes back. */
export function rolled(act: number) {
  const out = Math.min(ROLL, Math.max(0, act - WOBBLE));
  return out - Math.min(ROLL, Math.max(0, act - BACK));
}

export const rolling = (act: number) =>
  (act >= WOBBLE && act < WOBBLE + ROLL) || (act >= BACK && act < BACK + ROLL);

/** Whether the line apple `act` s into its act aimed along is still to be kept clear of. */
export const lined = (act: number) => act > 0 && act < BACK + ROLL;
