import { Layer, hex, pick, ramp, rnd } from "./brush";

// the road's land: the far picture's horizon is its row 0
const ROAD = ramp("22365c 33507f 4a6a9c 6585b4 88a4cc b0c4e0 d8e4f2");
export function land(b: Layer) {
  b.fill(-480, -14, 480, 640, (x, y) => {
    const h = Math.sin(x / 61) * 4 + Math.sin(x / 23 + 1) * 1.6,
      t = y - h;
    if (t < 0) return null;
    const fold = Math.sin(x / 47 + y / 17) * 0.07 + Math.sin(x / 19 - y / 8) * 0.035;
    return pick(
      ROAD,
      t < 1.4
        ? 0.85
        : 0.48 + fold - Math.min(0.22, t / 500) + Math.max(0, 1 - Math.hypot(x / 260, (y - 60) / 70)) * 0.18,
    );
  });
  for (let x = -480; x < 480; x += 0.5) {
    const y = 122 + Math.sin(x / 36) * 8,
      w = 4.6;
    b.fill(x, y - w, x, y + w, (p, q) =>
      pick(ramp("3d5f92 587bb0 7797c6"), 0.5 + (q - y) / 12 + Math.sin(p * 1.7 + q) * 0.12),
    );
  }
  for (let i = 0; i < 260; i++) b.dot(-480 + rnd() * 960, 8 + rnd() * 560, hex("eef4f8"));
}
