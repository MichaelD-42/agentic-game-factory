import { Layer, hex, pick, ramp, rnd } from "./brush";

// the road's land: the far picture's horizon is its row 0
const ROAD = ramp("22365c 33507f 4a6a9c 6585b4 88a4cc b0c4e0 d8e4f2");
export function land(b: Layer) {
  b.fill(-480, -14, 480, 906, (x, y) => {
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
  for (let i = 0; i < 410; i++) b.dot(-480 + rnd() * 960, 8 + rnd() * 890, hex("eef4f8"));
}
