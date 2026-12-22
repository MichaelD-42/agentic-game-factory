import { type C, type Layer, OUT, SNOWR, pick, ramp } from "./brush";

// What the painters of props share: their colours, boards, snow caps, and how a look or a frame is named.

export type Paint = (l: Layer) => void;
export type Frame = [scale: number, paint: Paint];

export const TIN = ramp("2e343e 4d5a72 7a8aa8 aebcd4 e6edf4");

export const GREENS = ramp("1a3d2a 2a5f3a 4a8f4e 7ab86a");

export const BLUES = ramp("233a66 3a5f9e 5f8fd0 a4c8ee");

export const REDS = ramp("6a1a1e 9c2a2a c8423b f07a62");

export const PLANKS = ramp("4a2f1e 6b4630 8f6240 b98a58 dcb27c");

export const FLAME = ramp("d9501c f58a2a fdc35a fff3b0");

export const FROM = [0.4, -0.7] as const; // where the light comes from

export const ICY = ramp("5f86b8 8fb4dc bcd8f0 e2f2fc ffffff");

export const SILK = ramp("b04a7a f472b6 fbb6d6");

export const BRASS = ramp("8a5a1c c08a34 e8bc58 fde68a");

/** Snow lying along the top of something from x0 to x1. */
export const capped = (l: Layer, x0: number, x1: number, y: number, deep = 2) =>
  l.fill(x0, y - deep, x1, y + 1, (x, v) =>
    v > y + Math.sin(x * 1.7) * 0.8 || (v < y - deep + 1 && (x < x0 + 1 || x > x1 - 1))
      ? null
      : pick(SNOWR, 0.95 - (v - y + deep) / 9),
  );

/** Boards from x0 to x1, a seam every `each` px down. */
export const boards = (
  l: Layer,
  [x0, y0, x1, y1]: readonly [number, number, number, number],
  tone: C[] = PLANKS,
  each = 4,
) =>
  l.fill(x0, y0, x1, y1, (x, y) =>
    (y - y0) % each >= each - 1
      ? tone[0]
      : pick(tone, 0.6 + (x - x0) / (x1 - x0) / 4 + Math.sin(x * 0.9 + y) * 0.06),
  );

export const eye = (l: Layer, x: number, y: number) => {
  l.box(x, y, x, y + 1, OUT);
};

export const post = (l: Layer, x: number, top: number, tone = PLANKS) =>
  l.fill(x - 1.5, top, x + 1.4, 0, (p) => pick(tone, 0.5 + (p - x) / 5));

export const looks = (kind: string, paints: Paint[]): [string, Paint][] =>
  paints.map((paint, k) => [`${kind}-${k}`, paint]);

/** A prop upright and swaying to either side. */
export const moved = (key: string, paint: (side: number) => Paint): [string, Paint][] => [
  [key, paint(0)],
  [`${key}~1`, paint(1)],
  [`${key}~2`, paint(-1)],
];
