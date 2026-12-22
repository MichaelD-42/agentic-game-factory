import { ENGINE, GOOSE, GOSLING, JACK, WAGON } from "./kinds";
import type { Way } from "./acts";

// Who visits a night and is no grump: how the toy train, the geese and the jack-in-the-box move (arrivals.ts sends them).

export const WHISTLE = 1.6; // s a train waits outside the view, its rails laid across it: the warning
export const STEAM = 95; // px/s it runs: about his walk, so he steps off its line rather than race it
export const COUPLED = 23; // px from one wagon to the next
const WADDLE = 50; // px/s a goose walks
const TURN = 1.5; // rad/s she turns at most: she comes round in a curve, and he can step inside it
const HASTE = 80; // px/s a gosling runs at most to catch up
export const ROW = 14; // px it keeps behind the one ahead
const NEAR = 58; // px from a box at which it begins to rattle
export const RATTLE = 0.8; // s it does: the warning
export const OUT = 0.6; // s the jester is out
const TIRED = 1.6; // s the box then rests

/** The part of the horde a visitor moves; `Horde` fits it. */
type Moved = Record<"x" | "y" | "vx" | "vy" | "act" | "held", Float32Array> &
  Record<"head" | "ahead", Int16Array> & { kind: Uint8Array; grumpy: (i: number) => boolean };

/** Whether a jack-in-the-box `act` s into his act is out of his box. */
export const popped = (act: number) => act >= RATTLE && act < RATTLE + OUT;

export const trains = (kind: number) => kind === ENGINE || kind === WAGON;

/** Visitor i's step; false for one that walks as a Humbug does. */
export function visits(h: Moved, i: number, way: Way, dt: number) {
  const kind = h.kind[i];
  if (kind === JACK) return lurk(h, i, way.d, dt);
  if (kind === GOOSE) return steer(h, i, way, dt);
  if (kind === GOSLING) return trot(h, i, dt);
  if (kind === ENGINE) return steam(h, i, dt);
  h.x[i] = h.x[h.head[i]] - Math.sign(h.vx[i]) * COUPLED * h.ahead[i];
  h.y[i] = h.y[h.head[i]];
  return true;
}

function lurk(h: Moved, i: number, d: number, dt: number) {
  if (h.act[i] > 0 || d < NEAR) h.act[i] += dt;
  if (h.act[i] >= RATTLE + OUT + TIRED) h.act[i] = 0;
  return true;
}

function steer(h: Moved, i: number, { ux, uy }: Way, dt: number) {
  const [vx, vy] = [h.vx[i], h.vy[i]];
  const to = Math.atan2(uy, ux);
  let turn = vx === 0 && vy === 0 ? 0 : to - Math.atan2(vy, vx);
  if (turn > Math.PI) turn -= 2 * Math.PI;
  if (turn < -Math.PI) turn += 2 * Math.PI;
  const left = Math.sign(turn) * Math.max(0, Math.abs(turn) - TURN * dt); // still to turn after this step
  h.vx[i] = Math.cos(to - left) * WADDLE;
  h.vy[i] = Math.sin(to - left) * WADDLE;
  h.x[i] += h.vx[i] * dt;
  h.y[i] += h.vy[i] * dt;
  return true;
}

function trot(h: Moved, i: number, dt: number) {
  const j = h.ahead[i];
  if (h.kind[h.head[i]] !== GOOSE || !h.grumpy(h.head[i]) || j < 0) return false; // it lost her
  const dx = h.x[j] - h.x[i];
  const dy = h.y[j] - h.y[i];
  const d = Math.hypot(dx, dy) || 1;
  const go = Math.min(HASTE * dt, Math.max(0, d - ROW));
  h.vx[i] = dx;
  h.x[i] += (dx / d) * go;
  h.y[i] += (dy / d) * go;
  return true;
}

function steam(h: Moved, i: number, dt: number) {
  h.act[i] += dt;
  if (h.act[i] >= WHISTLE) h.x[i] += h.vx[i] * dt;
  return true;
}
