import { APART, BISCUIT, CALM, FRESH, GOSLING, MAX, PIECES } from "./kinds";
import { trains } from "./visitors";

// What happens to the others when one leaves: a goose's goslings, a train's wagons, a gingerbread man's pieces.

/** The part of the horde this moves; `Horde` fits it, without this file importing horde.ts back. */
type Leading = Record<"x" | "y" | "calm" | "flash", Float32Array> & {
  alive: Uint8Array;
  kind: Uint8Array;
  head: Int16Array;
  ahead: Int16Array;
  broken: number;
  brokeX: number;
  brokeY: number;
  grumpy(i: number): boolean;
  free(i: number): void;
  spawnAt(x: number, y: number, kind: number): number;
};

/** Slot i is calm: whoever it led is too, and who walked behind it closes up. */
export function closeUp(h: Leading, i: number) {
  for (let j = 0; j < MAX; j++) {
    if (!h.grumpy(j) || h.kind[j] < GOSLING) continue;
    if (h.head[j] === i) h.calm[j] = CALM;
    else if (h.kind[j] === GOSLING && h.ahead[j] === i) h.ahead[j] = h.ahead[i];
  }
}

/** Gingerbread man i breaks into biscuits, as many as the pool has room for. */
export function crumble(h: Leading, i: number) {
  const { x, y } = h;
  for (let k = 0; k < PIECES; k++) {
    const angle = (k / PIECES) * Math.PI * 2;
    const j = h.spawnAt(x[i] + Math.cos(angle) * APART, y[i] + Math.sin(angle) * APART, BISCUIT);
    if (j >= 0) h.flash[j] = FRESH;
  }
  h.broken++;
  h.brokeX = x[i];
  h.brokeY = y[i];
  h.free(i); // last, so no biscuit takes his slot while the hit still reads it
}

/** The train of engine i has gone by. */
export function depart(h: Leading, i: number) {
  for (let j = 0; j < MAX; j++) if (h.alive[j] && trains(h.kind[j]) && h.head[j] === i) h.free(j);
}
