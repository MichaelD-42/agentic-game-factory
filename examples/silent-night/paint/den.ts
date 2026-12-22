import { type Layer, hex, part, pick, ramp, shadow } from "./brush";
import { fir } from "./things";

/** The enchanted forest on the road's map: the old fir with a door, lanterns in it, glowing mushrooms before it. */
export const den = (b: Layer) => {
  for (const [x, y, h] of [
    [10, 52, 34],
    [63, 52, 36],
    [36, 60, 60],
    [8, 67, 26],
    [66, 68, 28],
  ] as const) {
    shadow(b, x, y, h * 0.3);
    fir(b, x, y, h, { far: false, snow: 0.42 });
  }
  const bark = ramp("2c2030 46323c 644a48 86685a a98a72");
  part(b, (l) =>
    l.fill(22, 42, 50, 68, (x, y) => {
      const half = 10 + Math.max(0, y - 58) ** 1.6 * 0.12;
      return Math.abs(x - 36) > half ? null : pick(bark, 0.55 + (x - 36) / 34 + Math.sin(x * 1.5) * 0.12);
    }),
  );
  part(b, (l) =>
    l.fill(30, 50, 42, 68, (x, y) => {
      const round = Math.hypot((x - 36) / 6, (y - 56) / 6);
      if (y < 56 && round > 1) return null;
      return Math.abs(x - 36) > 4.6 || (y < 56 && round > 0.76)
        ? hex("b98a58")
        : pick(ramp("3c2c6a 5c4a9c 9080cc"), 0.8 - (x - 30) / 18);
    }),
  );
  b.dot(39, 60, hex("dfe6f0"), 1.6);
  for (const [x, y, r, tones] of [
    [18, 68, 5, "2a7f94 48b8c4 8ce8e0 e0fff8"],
    [55, 67, 4.4, "943f7c c8649c f09ac4 ffe4f2"],
    [11, 69, 3.4, "5a3f94 8a64c8 bd9af0 f0e4ff"],
  ] as const) {
    part(b, (l) => {
      l.box(x - 1, y - 5, x + 1, y, hex("e6eefc"));
      l.ball([x, y - 6], [r, r * 0.75], ramp(tones), [0.4, -0.7]);
    });
  }
  for (const [x, y] of [
    [22, 34],
    [50, 30],
    [30, 16],
  ])
    part(b, (l) => l.ball([x, y], [2.2, 2.8], ramp("d9501c f58a2a fdc35a fff3b0"), [0, 0.3]));
};
