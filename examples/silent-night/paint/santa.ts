import { type At, GOLD, type Layer, OUT, SNOWR, hex, part, pick, ramp } from "./brush";

const SUIT = ramp("6a1418 a3242a cf3a36 ec6a58");
const BEARD = ramp("a9bcd6 d5e1ee f4f8fc ffffff");
const FROM = [0.4, -0.7] as const;

const arm = (l: Layer, s: number, hand: At) => {
  l.line([s * 11, -17], hand, 5, SUIT[s > 0 ? 2 : 1]);
  l.ball(hand, [2.8, 2.8], ramp("1f4a2a 2f6b3c 4a8f4e"), FROM);
};

/** Santa at the night's size, his boots on y 0; `laughs`: his head thrown back, his belly shaking. */
export function santa(b: Layer, laughs = false) {
  const up = laughs ? -1 : 0;
  part(b, (l) => {
    for (const s of [-1, 1]) {
      if (!laughs) arm(l, s, [s * 14, -8]);
      l.box(s * 5 - 3, -5, s * 5 + 2, -2, hex("1c2028"));
      l.ball([s * 5 + 0.6, -1.6], [4, 2.2], ramp("161a22 2e343e 5a6474"), FROM);
    }
  });
  part(b, (l) => {
    l.ball([0, -13], [12, 10], SUIT, FROM);
    l.box(-1, -14, 0, -4, SNOWR[3]);
    l.fill(-12, -10, 12, -8, (x) => (Math.abs(x) < 11.6 ? hex("1c2028") : null));
    l.box(-3, -11, 2, -7, GOLD[3]);
    l.box(-1, -10, 0, -8, hex("1c2028"));
    l.fill(-11, -5, 11, -3, (x) => (Math.abs(x) < 8.6 ? pick(BEARD, 0.7 + x / 30) : null));
  });
  if (laughs) for (const s of [-1, 1]) part(b, (l) => arm(l, s, [s * 6, -8])); // he holds his belly
  part(b, (l) => {
    const y = up;
    l.fill(-10, y - 29, 10, y - 11, (x, v) => {
      const t = (v - y + 29) / 18;
      const half = t < 0.4 ? 8.4 : 9.4 * Math.sqrt(Math.max(0, 1 - ((t - 0.4) / 0.62) ** 2));
      return Math.abs(x) > half
        ? null
        : pick(BEARD, 0.8 + x / 40 - (Math.sin(x * 1.5 + v / 3) < -0.7 ? 0.3 : 0));
    });
    l.fill(-6, y - 31, 6, y - 22, (x, v) =>
      Math.hypot(x / 7, (v - y + 26) / 5.4) < 1 ? hex(x > -3 ? "fcd2ae" : "eeb08a") : null,
    );
    for (const x of [-4, 3]) {
      if (laughs) l.line([x - 1, y - 26], [x + 1.4, y - 27], 1, OUT);
      else {
        l.box(x, y - 27, x + 1, y - 25, OUT);
        l.dot(x + 1, y - 27, hex("ffffff"));
      }
    }
    for (const x of [-6, 5]) l.box(x, y - 24, x + 1, y - 24, hex("f09a8a"));
    l.fill(-7, y - 23, 7, y - 20, (x, v) =>
      Math.abs(x) > 1 && v < y - 20.4 - Math.abs(x) * 0.12 ? BEARD[3] : Math.abs(x) > 1 ? BEARD[1] : null,
    );
    if (laughs)
      l.fill(-3, y - 20, 3, y - 17, (x, v) =>
        Math.hypot(x / 3, (v - y + 20) / 3) < 1 ? hex("7a2028") : null,
      );
    l.ball([0, y - 23.6], [2.2, 2], ramp("c8604a e88a70 ffc0a4"), FROM);
  });
  part(b, (l) => {
    const y = up - 32;
    l.fill(-14, y - 12, 10, y, (x, v) => {
      const t = (y - v) / 12;
      const c = -8 * t ** 1.8;
      return Math.abs(x - c) > 8.4 * (1 - t) ** 0.8 + 0.8 ? null : pick(SUIT, 0.55 + (x - c) / 26);
    });
    l.line([-8, y - 11], [-11, y - 6], 2.6, SUIT[1]);
    l.ball([-11.4, y - 4], [2.5, 2.5], SNOWR, FROM);
    l.fill(-9, y - 1, 9, y + 2, (x) => pick(BEARD, 0.75 + x / 40));
  });
}
