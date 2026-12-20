import { type At, type C, Layer, bay, glow, hex, pick, ramp, rnd, view } from "./brush";
import { fir } from "./things";

export const MR = ramp("d9b978 f0d794 fde9a8 fff6d6");
// how far the moon, the King and his crowd stand right of the cover's
const moon = () => [238 + view.foe, 58, 47] as const;
export function aurora(b: Layer, x0: number, x1: number) {
  for (const [base, amp, col, len, ph, s0] of [
    [66, 10, "39b58a", 60, 0, 0.62],
    [90, 7, "7fe0b4", 46, 1.7, 0.6],
    [52, 9, "a45fd0", 40, 3.1, 0.45],
  ] as const)
    b.tint(x0, base - 90, Math.min(x1, 205), base + 20, (x, y, c) => {
      const foot = base + amp * Math.sin(x / 21 + ph) + 4 * Math.sin(x / 8 + ph),
        k = foot - y;
      if (k < 0 || k > len) return c;
      const ray = 0.6 + 0.4 * Math.sin(x / 3.1 + ph * 3) * Math.sin(x / 7.7);
      const s = s0 * Math.min(1, (205 - x) / 80) * ray * (k < 4 ? k / 4 : 1 - (k - 4) / (len - 4));
      const q = Math.floor(s * 6 + bay()) / 6;
      return q > 0 ? glow(c, hex(col), q * 0.75) : c;
    });
}

function sky(b: Layer, x0: number, x1: number, y0: number, y1: number) {
  const SKY = ramp("070a15 0a1020 10192f 182542 22345e 2f487a 43629a 5a7ab0");
  const [mx, my, mr] = moon();
  b.fill(x0, y0, x1, y1, (x, y) =>
    pick(
      SKY,
      0.1 + Math.max(-0.1, y / 190) + Math.max(0, 0.36 - Math.max(0, Math.hypot(x - mx, y - my) - mr) / 220),
    ),
  );
  const n = Math.round(((x1 - x0) * (y1 - y0)) / 330);
  for (let i = 0; i < n; i++) {
    const x = x0 + rnd() * (x1 - x0),
      y = y0 + rnd() * (105 - y0);
    if (Math.hypot(x - mx, y - my) < mr + 8) continue;
    b.dot(x, y, hex(["a9bcd6", "6d84a8", "eef4f8", "4a6390"][i % 4]), 0.6);
    if (i % 17 === 0) {
      for (const [p, q] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ])
        b.dot(x + p / view.z, y + q / view.z, hex("6d84a8"), 0.6);
      b.dot(x, y, hex("ffffff"), 0.6);
    }
  }
  if (!view.split) aurora(b, x0, x1);
  b.ball([mx, my], [mr, mr], MR, [-0.45, -0.5]);
  for (const [p, q, r] of [
    [-22, -12, 7],
    [-31, 8, 4],
    [-5, -29, 5],
    [17, -24, 6.5],
    [31, -7, 4.5],
    [-13, 12, 5],
    [35, 10, 3],
    [6, -8, 3],
  ]) {
    b.fill(mx + p - r, my + q - r, mx + p + r, my + q + r, (x, y) => {
      const d = Math.hypot(x - mx - p, y - my - q) / r;
      return d > 1 ? null : pick(MR, 0.34 + d * 0.12 + ((y - my - q) / r) * 0.22);
    });
  }
}

/** Peaks as triangles, lit on the moon's side, with snow caps that end in a zigzag. */
function peaks(
  b: Layer,
  [x0, x1]: At,
  { step, foot, high: h, rock: R, snow: S }: { step: number; foot: number; high: At; rock: C[]; snow: C[] },
) {
  const list: [number, number, number][] = [];
  for (let x = x0 - step; x < x1 + step; x += step * (0.7 + rnd() * 0.6))
    list.push([x, h[0] + rnd() * (h[1] - h[0]), 0.95 + rnd() * 0.35]);
  for (const [cx, hh, m] of list.sort((p, q) => q[1] - p[1]))
    b.fill(cx - hh / m - 2, foot - hh, cx + hh / m + 2, foot + 20, (x, y) => {
      const d = y - (foot - hh);
      const wob = Math.sin(y / 3 + cx) * 1.2 + Math.sin(y / 7.3 + cx * 2) * 1.5;
      const u = x - cx;
      if (Math.abs(u) > (d / m) * 1 + Math.sin(y * 1.1 + cx) * 0.7) return null;
      const lit = u > wob + d * 0.08;
      const cap = hh * 0.34 + (Math.abs(((u + 900) % 9) - 4.5) - 2) * 1.7;
      return d < cap ? pick(S, (lit ? 0.85 : 0.25) - d / 90) : pick(R, (lit ? 0.75 : 0.3) - d / 70);
    });
}

export function far(b: Layer, x0: number, x1: number, y0: number, y1: number) {
  sky(b, x0, x1, y0, y1);
  peaks(b, [x0, x1], {
    step: 46,
    foot: 122,
    high: [34, 52],
    rock: ramp("16223f 1f3158 2c4272 3d5890"),
    snow: ramp("4f6ca0 7f9ac4 b7c9e2 e4edf6"),
  });
  peaks(b, [x0, x1], {
    step: 30,
    foot: 126,
    high: [18, 30],
    rock: ramp("131d38 1a2a4c 253a66"),
    snow: ramp("3d5890 5f7cb0 93abd0"),
  });
  b.fill(x0, 124, x1, y1, () => hex("13203c"));
  for (let x = x0 - 4; x < x1 + 8; x += 5 + rnd() * 4)
    fir(b, x, 134 + rnd() * 5, 22 + rnd() * 15, { far: true, snow: 0.28 });
}
