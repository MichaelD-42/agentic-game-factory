export type C = number;

export type At = readonly [number, number];

/** The picture being painted: its scale, size and origin, the device pixel in hand, the dice, and how the title sets its stage. */
export const view = { z: 1, w: 320, h: 180, ox: 0, oy: 0, dx: 0, dy: 0, seed: 7, foe: 0, split: false };
export const hex = (s: string): C => parseInt(s, 16);
export const ramp = (s: string) => s.split(" ").map(hex);
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
export const bay = () => (BAYER[(view.dy & 3) * 4 + (view.dx & 3)] + 0.5) / 16;
export const pick = (r: C[], v: number) => {
  const t = Math.max(0, Math.min(0.9999, v)) * (r.length - 1),
    i = Math.floor(t),
    f = (t - i - 0.5) * 1.9 + 0.5;
  return r[i + (f > bay() ? 1 : 0)];
};
export const rnd = () => (view.seed = (view.seed * 16807) % 2147483647) / 2147483647;
export const mix = (a: C, b: C, t: number) =>
  [16, 8, 0].reduce((o, s) => o | (Math.round(((a >> s) & 255) * (1 - t) + ((b >> s) & 255) * t) << s), 0);
export const glow = (a: C, b: C, t: number) =>
  [16, 8, 0].reduce((o, s) => {
    const p = (a >> s) & 255,
      q = (b >> s) & 255;
    return o | (Math.round(255 - ((255 - p) * (255 - q * t)) / 255) << s);
  }, 0);
export const OUT = hex("10141c"),
  SNOWR = ramp("7f95ba a9bcd6 d5e1ee eef4f8 ffffff"),
  WOOD = ramp("3f2818 5a3a24 7a4e34 a87850");
type F = (x: number, y: number) => C | null;

export class Layer {
  px = new Int32Array(view.w * view.h).fill(-1);
  dev(x: number, y: number, c: C) {
    if (x >= 0 && y >= 0 && x < view.w && y < view.h) this.px[y * view.w + x] = c;
  }
  at(x: number, y: number) {
    return x >= 0 && y >= 0 && x < view.w && y < view.h ? this.px[y * view.w + x] : -1;
  }
  fill(x0: number, y0: number, x1: number, y1: number, f: F) {
    const a = Math.max(0, Math.round((x0 + view.ox) * view.z)),
      b = Math.min(view.w, Math.round((x1 + 1 + view.ox) * view.z)),
      c = Math.max(0, Math.round((y0 + view.oy) * view.z)),
      d = Math.min(view.h, Math.round((y1 + 1 + view.oy) * view.z));
    for (view.dy = c; view.dy < d; view.dy++)
      for (view.dx = a; view.dx < b; view.dx++) {
        const q = f((view.dx + 0.5) / view.z - view.ox - 0.5, (view.dy + 0.5) / view.z - view.oy - 0.5);
        if (q !== null) this.px[view.dy * view.w + view.dx] = q;
      }
  }
  box(x0: number, y0: number, x1: number, y1: number, c: C) {
    this.fill(x0, y0, x1, y1, () => c);
  }
  dot(x: number, y: number, c: C, r = 1) {
    const n = Math.max(1, Math.round(r * view.z)),
      a = Math.round((x + view.ox) * view.z),
      b = Math.round((y + view.oy) * view.z);
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) this.dev(a + i, b + j, c);
  }
  ball(
    [cx, cy]: At,
    [rx, ry]: At,
    r: C[],
    [lx, ly]: At = [-0.5, -0.6],
    { fuzz = 0, rim = null, side = 0 }: { fuzz?: number; rim?: C | null; side?: number } = {},
  ) {
    this.fill(cx - rx - 3, cy - ry - 3, cx + rx + 3, cy + ry + 3, (x, y) => {
      const u = (x - cx) / rx,
        v = (y - cy) / ry,
        a = Math.atan2(v, u),
        h = Math.hypot(u, v);
      const tooth = fuzz ? Math.abs((((a * Math.round(rx * 0.75)) / Math.PI) % 1) + (a < 0 ? 1 : 0)) : 0;
      const e = 1 + fuzz * (tooth - 0.5);
      if (h > e) return null;
      if (rim !== null && h > e - 2.2 / rx && u * side > 0.15 + v * 0.3) return rim;
      return pick(
        r,
        0.56 + 0.42 * (u * lx + v * ly) - 0.3 * Math.max(0, h - 0.62) * (u * lx + v * ly > 0.3 ? 0 : 1),
      );
    });
  }
  line([x0, y0]: At, [x1, y1]: At, w: number, c: C) {
    const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) * view.z) * 2 + 1;
    for (let i = 0; i <= n; i++)
      this.dot(x0 + ((x1 - x0) * i) / n - (w - 1) / 2, y0 + ((y1 - y0) * i) / n - (w - 1) / 2, c, w);
  }
  outline(c = OUT) {
    const o = this.px.slice();
    for (let y = 0; y < view.h; y++)
      for (let x = 0; x < view.w; x++)
        if (
          this.px[y * view.w + x] < 0 &&
          (this.at(x - 1, y) >= 0 ||
            this.at(x + 1, y) >= 0 ||
            this.at(x, y - 1) >= 0 ||
            this.at(x, y + 1) >= 0)
        )
          o[y * view.w + x] = c;
    this.px = o;
    return this;
  }
  over(b: Layer) {
    for (let i = 0; i < view.w * view.h; i++) if (b.px[i] >= 0) this.px[i] = b.px[i];
    return this;
  }
  tint(x0: number, y0: number, x1: number, y1: number, f: (x: number, y: number, c: C) => C) {
    this.fill(x0, y0, x1, y1, (x, y) => {
      const c = this.px[view.dy * view.w + view.dx];
      return c < 0 ? null : f(x, y, c);
    });
  }
}

/** A heart 7 px wide, its corner at (x, y). */
export const heart = (l: Layer, x: number, y: number) =>
  [".rr.rr.", "rwrrrrr", "rrrrrrr", ".rrrrr.", "..rrr..", "...r..."].forEach((row, j) =>
    row.split("").forEach((c, i) => c !== "." && l.dot(x + i, y + j, hex(c === "w" ? "ffffff" : "f472b6"))),
  );
export const part = (into: Layer, f: (l: Layer) => void, outline: C | null = OUT) => {
  const l = new Layer();
  f(l);
  if (outline !== null) l.outline(outline);
  into.over(l);
};
export const shadow = (b: Layer, x: number, y: number, r: number) =>
  b.fill(x - r, y - 3, x + r, y + 3, (p, q) => {
    if (Math.hypot((p - x) / r, (q - y) / 3.2) > 1) return null;
    const c = b.px[view.dy * view.w + view.dx];
    return c < 0 ? null : mix(c, hex("1b2a52"), 0.45);
  });
/** A see-through shadow on whatever the night draws under it, only where the picture is empty. */
export const SHADE: C = 0x1000000;
export const shade = (b: Layer, x: number, y: number, r: number) =>
  b.fill(x - r, y - 3, x + r, y + 2, (p, q) =>
    b.px[view.dy * view.w + view.dx] < 0 && Math.hypot((p - x) / r, (q - y + 0.5) / 2.6) < 1 ? SHADE : null,
  );
export const GREEN = ramp("26352d 3f5542 5d7a56 84a072 b0c894"),
  BROWN = ramp("3f2e20 634a34 8a6c4c b59468 d9bc8c"),
  LILA = ramp("37304c 564b70 7d6f9c a89ac4 cfc4e2"),
  RED = ramp("45181f 70262c a03c3e cc6258 ec9680"),
  PINK = ramp("b04084 e060a6 f683be fdaed8 ffe0ef");
export const layer = (f: (l: Layer) => void) => {
  const l = new Layer();
  f(l);
  return l;
};
export const INK = ramp("0d1119 161c28 232c3e 36435a"),
  GOLD = ramp("8a5a1c c98a2c f0c050 fde68a fffbe0"),
  SKIN = ramp("a85c3c cc8058 e8a77f f8cba4"),
  TOOTH = ramp("c9c3a4 f4efd8 ffffff");
