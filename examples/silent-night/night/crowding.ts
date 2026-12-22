import { MAX } from "./kinds";

/** The part of the horde this moves; `Horde` fits it, without this file importing horde.ts back. */
type Crowd = Record<"x" | "y", Float32Array> & {
  alive: Uint8Array;
  radius(i: number): number;
  steady(i: number): boolean;
  aloft(i: number): boolean;
};

const radii = new Float32Array(MAX); // of this step's grumps: looking both up for each pair took most of the step

/** Pushes every overlapping pair apart by half the overlap each. */
export function spread(horde: Crowd) {
  const { alive, x, y } = horde;
  const all = alive.length;
  let widest = 0;
  for (let i = 0; i < all; i++) {
    if (!alive[i]) continue;
    radii[i] = horde.radius(i);
    widest = Math.max(widest, radii[i]);
  }
  for (let i = 0; i < all; i++) {
    if (!alive[i]) continue;
    const reach = radii[i] + widest;
    for (let j = i + 1; j < all; j++) {
      const dx = x[j] - x[i]; // a push before this one may have moved i
      if (dx >= reach || dx <= -reach || !alive[j]) continue;
      const dy = y[j] - y[i];
      if (dy >= reach || dy <= -reach) continue;
      const apart = radii[i] + radii[j];
      if (dx * dx + dy * dy < apart * apart) push(horde, i, j, dx, dy);
    }
  }
}

/** Slots i and j, (dx, dy) from i to j, overlap: both give way by half, or one for both. */
function push(horde: Crowd, i: number, j: number, dx: number, dy: number) {
  const { x, y } = horde;
  const d = Math.hypot(dx, dy);
  const over = radii[i] + radii[j] - d;
  // The General and a dashing charger are not pushed: they keep the line their warning showed, and the grump gives way for both.
  const gi = horde.steady(i);
  const gj = horde.steady(j);
  if ((gi && gj) || horde.aloft(i) || horde.aloft(j)) return; // a jumper passes over them
  const pi = gi ? 0 : gj ? over : over / 2;
  const pj = gj ? 0 : gi ? over : over / 2;
  const nx = d > 0 ? dx / d : 1; // exactly on top of each other: part sideways
  const ny = d > 0 ? dy / d : 0;
  x[i] -= nx * pi;
  y[i] -= ny * pi;
  x[j] += nx * pj;
  y[j] += ny * pj;
}
