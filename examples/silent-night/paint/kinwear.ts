import { type At, type C, type Layer, hex, pick, ramp } from "./brush";

// What the elves' painting shares: their colours, pointed hats and bands.

/** How she stands: her feet's step, eyes shut, arms up, or each hand somewhere of its own beside her head's middle; `fly`: px her
 * locks lift as she drops; `bare`: without her hat. */
export type Pose = {
  step?: 0 | 1;
  blink?: boolean;
  up?: boolean;
  hands?: readonly [At, At];
  fly?: number;
  bare?: boolean;
};
export type Kin = {
  wide: number; // px from her coat's middle to its hem
  tall: number; // px her head is over the snow
  coat: C[];
  trim: C;
  boot: C[];
  hair: C[];
  hat: C[];
  brim: C[];
  extra: (l: Layer, pose: Pose, y: number) => void; // over the coat
  locks: (l: Layer, y: number, fly: number) => void; // behind the head
  crown: (l: Layer, y: number, lean: number) => void; // the hat
  skin?: C[];
};

export const SKIN = ramp("c27650 e8a77f f6c9a4 ffe2c4");
export const GREEN = ramp("1a3d2a 2a5f3a 3f8048 6aac5e 9acb82");
export const BLUE = ramp("3a5486 5f7cb0 8fb0dc c9def2");
export const BLOND = ramp("a8702c d9a03c f3cc66 fdeaa0");
export const BROWN = ramp("3f2414 6b3e26 9a6238");
export const WHITE = ramp("8a9cc0 cfdded ffffff");
export const COPPER = ramp("8f3418 d9692f f9a352");

/** A pointed hat from its brim `y` up, its tip drawn along by `lean`; returns nothing, the tip's ball is the caller's. */
export type Cone = { high: number; half: number; lean: number; stripe?: C[] };
export function cone(l: Layer, y: number, { high, half, lean, stripe }: Cone, tone: C[]) {
  l.fill(-half - Math.abs(lean) - 1, y - high, half + Math.abs(lean) + 1, y, (x, v) => {
    const t = (y - v) / high,
      c = lean * t ** 1.8,
      w = half * (1 - t) ** 0.8 + 0.9;
    if (t < 0 || t > 1 || Math.abs(x - c) > w) return null;
    const own = stripe && Math.floor((v + 60) / 2) % 2 ? stripe : tone;
    return pick(own, 0.55 + (x - c) / w / 2.8 + t * 0.1);
  });
}
export const band = (l: Layer, y: number, half: number, tone: C[]) =>
  l.fill(-half, y - 1, half, y + 1, (x) => pick(tone, 0.62 + x / (half * 3)));
export const ball = (l: Layer, at: At, r: number, tone: C[]) => l.ball(at, [r, r], tone, [0.4, -0.6]);

const WIRE = hex("8a5a1c");
/** Tähti's round wire glasses, one eye's. */
export function glasses(l: Layer, x: number, y: number) {
  for (const [a, b, c, d] of [
    [-1, -2, 2, -2],
    [-1, 2, 2, 2],
  ])
    l.box(x + a, y + b, x + c, y + d, WIRE);
  for (const a of [-1, 2]) l.box(x + a, y - 2, x + a, y + 2, WIRE);
  for (const a of [0, 1]) l.dot(x + a, y - 1, hex("ffffff"), 1);
}
