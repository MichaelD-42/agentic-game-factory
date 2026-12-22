import { type C, type Layer, hex, pick, ramp, view } from "./brush";

// The lake's thin ice, centred on (0, 0): three stages of cracking, the hole, and what splashes out of it.

type Paint = (l: Layer) => void;
type Picture = [key: string, paint: Paint];
const [RX, RY] = [30, 17]; // a hole's half width and height: night/cracks.ts
const WATER = ramp("0c1a38 14305a 1f4a7c 3a70a0");
const DARK = hex("1b2a52");
const LIT = hex("ffffff");
const ICE = ramp("7c92b7 a9c4e0 d5e6f4 ffffff");
const ARMS = [0.2, 1.15, 2.1, 2.9, 3.9, 4.75, 5.6];

/** Cracks out from the middle, `far` of the way to the rim, each a crooked line lit along its lower edge. */
const cracking =
  (far: number): Paint =>
  (l) => {
    const line = (color: C, down: number) =>
      ARMS.forEach((a, k) => {
        let from: [number, number] = [0, down];
        for (let s = 1; s <= 4; s++) {
          const d = (s / 4) * far;
          const bend = a + (((s + k) % 2) - 0.5) * 0.42;
          const to: [number, number] = [Math.cos(bend) * RX * d, Math.sin(bend) * RY * d + down];
          l.line(from, to, s < 3 ? 2 : 1, color);
          if (s === 3)
            l.line(to, [to[0] + Math.cos(a + 1.3) * 7 * far, to[1] + Math.sin(a + 1.3) * 4 * far], 1, color);
          from = to;
        }
      });
    line(LIT, 1);
    line(DARK, 0);
    if (far === 1)
      l.fill(-RX, -RY, RX, RY, (x, y) => {
        const d = Math.hypot(x / RX, y / RY);
        return d > 0.93 && d < 1 && Math.floor(Math.atan2(y, x) * 5) % 3 !== 0 ? DARK : null;
      });
  };

const hole: Paint = (l) => {
  const rim = (x: number, y: number) =>
    Math.hypot(x / RX, y / RY) +
    Math.sin(Math.atan2(y, x) * 9) * 0.05 +
    Math.sin(Math.atan2(y, x) * 4) * 0.03;
  l.fill(-RX - 5, -RY - 4, RX + 5, RY + 4, (x, y) => {
    if (rim(x, y) < 0.92) {
      if (rim(x, y - 4) >= 0.92) return pick(ICE, 0.25); // the ice's broken edge above the water
      return Math.abs((x * 0.4 + y * 3) % 13) < 0.9 && Math.abs(x) < 18
        ? WATER[3]
        : pick(WATER, 0.25 + y / 50);
    }
    return rim(x, y) < 1.02 ? LIT : null;
  });
  for (const [x, y, r] of [
    [-15, 3, 5],
    [13, -2, 4],
    [5, 9, 5],
  ])
    l.fill(x - r, y - r, x + r, y + r, (p, q) => {
      const d = Math.abs(p - x) / r + Math.abs(q - y) / (r * 0.6);
      return d > 1 ? null : q > y + r * 0.25 ? ICE[0] : pick(ICE, 0.8);
    });
};

/** Water thrown up round whoever falls in, `k` of three. */
const splash =
  (k: number): Paint =>
  (l) => {
    const out = 7 + k * 6;
    for (let i = 0; i < 9; i++) {
      const a = Math.PI + (i / 8) * Math.PI;
      const up = [10, 17, 12][k] * (0.7 + 0.3 * Math.sin(i * 5));
      const [x, y] = [Math.cos(a) * out, Math.sin(a) * up];
      if (k < 2) l.line([x * 0.7, y * 0.4], [x, y], 2, ICE[1]);
      l.dot(x - 1, y - 1, LIT, 3 - k * 0.5);
    }
    l.fill(-out - 3, -4, out + 3, 4, (x, y) => {
      const d = Math.hypot(x / (out + 3), y / 4);
      return d < 1 && d > 0.72 ? LIT : null;
    });
  };

/** Raised, as the canvas ends a few px under the feet: the sheet cuts it tight, so its middle stays its middle. */
const raised =
  (paint: Paint): Paint =>
  (l) => {
    view.oy -= RY + 6;
    paint(l);
  };

export const CRACKS: Picture[] = [
  ...[0.6, 0.85, 1].map((far, k): Picture => [`crack-${k}`, raised(cracking(far))]),
  ["hole-open", raised(hole)],
  ...[0, 1, 2].map((k): Picture => [`splash-${k}`, splash(k)]),
];
