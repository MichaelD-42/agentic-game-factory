import { type At, Layer, OUT, SNOWR, WOOD, hex, part, pick, ramp, shade, shadow } from "./brush";

/** Fairy lights over a fir `h` px tall and `w` wide, and the star on its tip. */
function candles(l: Layer, [cx, foot]: At, h: number, w: number) {
  for (let k = 0; k < 15; k++) {
    const v = 0.18 + (k / 15) * 0.7,
      u = Math.sin(k * 2.4) * 0.72 * v;
    l.dot(cx + (u * w) / 2, foot - h + v * h, hex(["fde68a", "ff8a7a", "7fd0ff", "f472b6"][k % 4]), 1.4);
  }
  for (const [p, q] of [
    [0, -2],
    [-2, 0],
    [-1, 0],
    [0, 0],
    [1, 0],
    [2, 0],
    [0, -1],
    [-1, 2],
    [1, 2],
    [0, 1],
  ])
    l.dot(cx + p, foot - h + q - 1, hex("fde68a"));
}

export function fir(
  b: Layer,
  cx: number,
  foot: number,
  h: number,
  {
    far = false,
    snow = 0.46,
    lights = false,
    lean = 0,
    ground = false,
    needles = ramp("10261f 1a3d2a 2a5f3a 3f8048 5a9c58"),
  } = {},
) {
  const w = h * 0.64;
  const G = far ? ramp("0e1830 13203c 1a2c4a 22385c") : needles;
  const SN = far ? ramp("22365c 2d4470 3d5890") : SNOWR;
  const T = 4;
  part(
    b,
    (l) => {
      l.fill(cx - h / 20, foot - h * 0.13, cx + h / 20, foot, (x) => pick(WOOD, 0.3 + (x - cx) / h));
      for (let t = T - 1; t >= 0; t--) {
        const top = foot - h + (t * h * 0.8) / T,
          len = h * 0.33,
          half = (w / 2) * ((t + 1.3) / (T + 0.3));
        l.fill(cx - half - 3, top, cx + half + 3, top + len + 3, (at, y) => {
          const x = at - Math.round((lean * (foot - y)) / h),
            v = (y - top) / len,
            u = (x - cx) / half;
          const sag = 1 + Math.abs(u) * 0.06 - Math.abs((((x - cx + 400) / (h * 0.085)) % 2) - 1) * 0.13;
          if (v < 0 || Math.abs(u) > v ** 0.9 || v > sag) return null;
          const edge = snow + Math.sin((x - cx) * (38 / h) + t * 2) * 0.1 - Math.max(0, u) * 0.25;
          if (v < edge || (v > sag - 0.12 && v < sag - 0.04 && Math.round(x * 1.3 + t) % 3 === 0))
            return pick(SN, 0.85 - u * 0.5 - v * 0.35);
          return pick(G, 0.5 - u * 0.5 + (v < edge + 0.12 ? -0.25 : 0.08));
        });
      }
      if (lights) candles(l, [cx, foot], h, w);
    },
    far ? null : OUT,
  );
  if (ground) shade(b, cx, foot, w * 0.52);
}

export function gift(b: Layer, [x, y]: At, [w, h]: At, c: string, r: string) {
  shadow(b, x, y, w * 0.7);
  part(b, (l) => {
    l.fill(x - w / 2, y - h, x + w / 2, y, (p, v) =>
      Math.abs(p - x) < w * 0.12 ? hex(r) : pick(ramp(c), (v < y - h + 2 ? 0.95 : 0.5) + (p - x) / w / 1.6),
    );
    for (const s of [-1, 1]) l.ball([x + s * 2.2, y - h - 1.4], [2.3, 1.7], [hex(r), hex("fff6d6")]);
  });
}
