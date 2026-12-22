import { type Layer, OUT, SNOWR, hex, part, pick, ramp } from "./brush";
import { FROM } from "./faces";

/** Santa in the snow globe, its foot at (x, y); or an elf, in green and without a beard. */
export const trapped = (b: Layer, x: number, y: number, elf = false) => {
  const coat = hex(elf ? "4a8f4e" : "c03a34");
  part(b, (l) => {
    l.box(x - 7, y - 3, x + 6, y, hex("6b4630"));
    l.box(x - 6, y - 4, x + 5, y - 4, hex("b98a58"));
  });
  part(b, (l) => {
    l.ball([x, y - 13], [9, 9], ramp("5f8fc0 8fb8dc b8d8f0"), FROM);
    l.fill(x - 8, y - 9, x + 8, y - 5, (p, v) => (Math.hypot(p - x, v - y + 13) < 8.4 ? SNOWR[3] : null));
    l.box(x - 3, y - 11, x + 2, y - 8, coat);
    l.box(x - 3, y - 14, x + 2, y - 12, hex("fccfa8"));
    if (!elf) l.box(x - 2, y - 12, x + 1, y - 10, SNOWR[4]);
    l.box(x - 3, y - 17, x + 2, y - 15, coat);
    for (const p of [-2, 1]) l.dot(x + p, y - 13, OUT);
    l.line([x - 6, y - 16], [x - 4, y - 19], 1.4, hex("ffffff"));
  });
};

/** The great globe of the intro, clear inside, so what it traps shows through. */
export const globe = (b: Layer) => {
  const [mid, r] = [-32, 22];
  part(b, (l) => {
    l.fill(-17, -9, 17, 0, (x, y) =>
      Math.abs(x) < 13 + (y + 9) * 0.45
        ? pick(ramp("4a2f1e 6b4630 8f6240 b98a58"), 0.55 + x / 50 - (y + 9) / 40)
        : null,
    );
    l.box(-13, -9, 12, -8, hex("fde68a"));
  });
  const glass = (l: Layer) =>
    l.fill(-r, mid - r, r, mid + r, (x, y) => {
      const d = Math.hypot(x, y - mid);
      if (d > r) return null;
      if (y > mid + 13 + Math.sin(x / 5)) return pick(SNOWR, 0.75 + x / 60);
      return d > r - 2 ? pick(ramp("6f9ad0 a8cdf0 e6f4ff"), 0.5 + (x - (y - mid)) / 60) : null;
    });
  const rim = (l: Layer) =>
    l.fill(-r - 1, mid - r - 1, r + 1, mid + r + 1, (x, y) =>
      Math.abs(Math.hypot(x, y - mid) - r - 0.5) < 0.6 ? OUT : null,
    );
  part(b, glass, null);
  part(b, rim, null);
  b.line([-15, mid - 5], [-8, mid - 15], 2, hex("ffffff"));
  b.dot(-16, mid - 1, hex("ffffff"), 2);
};
