import { type At, type C, type Layer, hex, part, rnd } from "./brush";
import { FROM, GREENS, REDS } from "./tones";

// The green that hangs about at Christmas: fir garlands, holly, and stars.

export const BULBS = ["fde68a", "ff6a5a", "7fd0ff"].map(hex);

/** A tuft of a fir garland at (x, y): laid close together they make one. */
export const needles = (l: Layer, [x, y]: At) => {
  const a = rnd() * Math.PI * 2;
  l.line([x, y], [x + Math.cos(a) * 2.4, y + Math.sin(a) * 1.8], 1.2, GREENS[Math.floor(rnd() * 3)]);
};

/** Two leaves and three berries. */
export const holly = (b: Layer, [x, y]: At) => {
  part(b, (l) => {
    for (const s of [-1, 1]) l.ball([x + s * 3.4, y - 0.6], [3.4, 1.9], GREENS, FROM);
  });
  part(b, (l) => {
    for (const [dx, dy] of [
      [-1.2, 0.4],
      [1.2, 0.4],
      [0, -1.4],
    ])
      l.ball([x + dx, y + dy], [1.3, 1.3], REDS, FROM);
  });
};

/** A five-pointed star of radius r, one point up. */
export const starry = (l: Layer, [x, y]: At, r: number, tone: C[]) =>
  l.fill(x - r, y - r, x + r, y + r, (p, v) => {
    const a = Math.atan2(p - x, y - v);
    const edge = r * (0.72 + 0.28 * Math.cos(a * 5));
    const d = Math.hypot(p - x, v - y);
    return d > edge
      ? null
      : tone[Math.min(tone.length - 1, Math.floor((0.75 + (p - v - x + y) / r / 5) * tone.length))];
  });
