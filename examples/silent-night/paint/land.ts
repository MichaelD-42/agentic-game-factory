import { Layer, SNOWR, WOOD, bay, hex, mix, part, pick, ramp, rnd, view } from "./brush";
import { fir } from "./things";

const wave = (x: number) => 151 + 4 * Math.sin(x / 38 + 0.6) + 1.6 * Math.sin(x / 13);
const HX = 33;
// the cottage's middle and foot
const HY = 135;
function cottage(b: Layer) {
  part(b, (l) => {
    l.fill(HX - 19, HY - 18, HX + 19, HY, (x, y) =>
      (y - HY + 40) % 4.5 < 1
        ? hex("3f2818")
        : pick(WOOD, 0.62 - (x - HX) / 55 - (((y - HY + 40) % 4.5) / 4.5) * 0.15),
    );
    for (const s of [-1, 1])
      for (let k = 0; k < 4; k++)
        l.ball([HX + s * 19, HY - 15.5 + k * 4.5], [1.8, 1.8], ramp("5a3a24 a87850 d9a066"));
    l.fill(HX + 7, HY - 43, HX + 13, HY - 24, (x, y) =>
      y < HY - 40.5
        ? hex("eef4f8")
        : (y - HY + 60) % 3 < 0.7
          ? hex("6a2320")
          : pick(ramp("6a2320 8f2a25 c8423b"), 0.7 - (x - HX - 7) / 9),
    );
    l.fill(HX - 27, HY - 38, HX + 27, HY - 13, (x, y) => {
      const r = y - HY + 37,
        half = 3 + r * 1.12;
      if (Math.abs(x - HX) > half || y > HY - 16 + Math.sin(x * 1.4) * 1.1) return null;
      return pick(SNOWR, 0.95 - (x - HX) / 48 - r / 55 + Math.sin(x / 5 + y / 3) * 0.05);
    });
    l.box(HX - 4, HY - 12, HX + 4, HY, hex("3f2818"));
    l.fill(HX - 3, HY - 11, HX + 3, HY, (x) => pick(ramp("6a1f20 8f2a25 c8423b"), 0.6 - (x - HX) / 8));
    l.ball([HX, HY - 8], [2.4, 2.4], ramp("1f4a2a 4a8f4e"));
    l.dot(HX, HY - 8, hex("8f2a25"));
    l.dot(HX + 2, HY - 4, hex("fde68a"));
    for (const s of [-1, 1]) {
      const wx = HX + s * 11.5;
      l.box(wx - 4, HY - 13, wx + 4, HY - 5, hex("3f2818"));
      l.fill(wx - 3, HY - 12, wx + 3, HY - 6, (x, y) =>
        Math.abs(x - wx) < 0.5 || Math.abs(y - HY + 9) < 0.5
          ? hex("a87850")
          : pick(ramp("f59e42 fdc35a fde68a fff6d6"), 0.75 - (HY - 9 - y) / 12),
      );
      l.box(wx - 4.5, HY - 4.6, wx + 4.5, HY - 4, hex("eef4f8"));
    }
  });
}

function chimneySmoke(b: Layer) {
  for (let k = 0; k < 16; k++) {
    const x = HX + 10 + Math.sin(k / 2.2) * 3 + k * 0.9,
      y = HY - 46 - k * 3.2,
      r = 2 + k * 0.3;
    b.fill(x - r, y - r, x + r, y + r, (p, q) => {
      if (Math.hypot(p - x, q - y) > r || bay() > 0.8 - k / 19) return null;
      const c = b.px[view.dy * view.w + view.dx];
      return c < 0 ? hex("5876aa") : mix(c, hex("a9bcd6"), 0.55);
    });
  }
}

export function near(b: Layer, x0: number, x1: number, y1: number) {
  const HILL = ramp("2c4272 3d5890 5876aa 7f9ac4 a9bcd6 cfdded");
  b.fill(x0, 118, x1, y1, (x, y) => {
    const t = y - (133 + 6 * Math.sin(x / 46 + 2.2) + 2 * Math.sin(x / 17));
    return t < 0 ? null : pick(HILL, (t < 1.6 ? 0.95 : 0.66) - t / 34 + Math.sin(x / 15 + y / 4) * 0.05);
  });
  for (const [x, y, h] of [
    [-150, 138, 40],
    [-118, 140, 52],
    [-86, 137, 34],
    [-52, 140, 48],
    [-24, 136, 36],
    [4, 138, 44],
    [66, 134, 35],
    [84, 132, 25],
    [168, 133, 21],
    [184, 135, 31],
    [318 + view.foe, 138, 42],
    [352, 139, 50],
    [384, 137, 36],
    [420, 140, 52],
    [456, 138, 40],
  ])
    if (x > x0 - 30 && x < x1 + 30) fir(b, x, y, h, { far: false, snow: 0.46, lights: x === 66 });
  cottage(b);
  chimneySmoke(b);
  const FG = ramp("3a5486 4f6ca0 7390bf 9db3d6 c3d3e8 e4edf6 ffffff");
  b.fill(x0, 138, x1, y1, (x, y) => {
    const t = y - wave(x);
    return t < 0
      ? null
      : pick(
          FG,
          (t < 1.5 ? 0.95 : 0.72) -
            Math.min(0.5, t / 75) +
            Math.sin(x / 19 + y / 5) * 0.06 +
            Math.sin(x / 41 - y / 9) * 0.05,
        );
  });
  for (let i = 0; i < (x1 - x0) / 5; i++) {
    const x = x0 + rnd() * (x1 - x0),
      y = wave(x) + 4 + rnd() * Math.max(10, y1 - 158);
    b.dot(x, y, hex("ffffff"), 0.6);
  }
}

/** The lantern's light on what stands in it. */
export const light = (b: Layer, lx: number, gy: number) => {
  const WARM = ramp("b08468 dba56c f5cc8e fde6b8 fff6d6");
  b.fill(lx - 62, gy - 18, lx + 64, gy + 20, (x, y) => {
    if (y < wave(x) + 1.5 && gy < 180) return null;
    const w = 1 - Math.hypot((x - lx) / 60, (y - gy) / 17);
    return w > 0 && b.px[view.dy * view.w + view.dx] >= 0 && w > bay() * 0.5
      ? pick(WARM, 0.12 + w * 1.1)
      : null;
  });
};
