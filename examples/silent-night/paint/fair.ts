import { type C, type Layer, hex, part, pick, ramp, shadow, SNOWR } from "./brush";
import { fir } from "./things";
import { BLUES, GREENS, PLANKS, REDS, TIN } from "./tones";

/** The Christmas market on the road's map: a big wheel behind the tall tree, two booths before it. */
export const fair = (b: Layer) => {
  const [cx, cy, r] = [49, 27, 21];
  part(b, (l) => {
    for (const s of [-1, 1]) l.line([cx, cy], [cx + s * 12, 58], 2.6, REDS[s > 0 ? 1 : 2]);
    for (let a = 0; a < Math.PI * 2; a += 0.03)
      l.dot(cx + Math.cos(a) * r, cy + Math.sin(a) * r, TIN[4], 1.8);
    for (let k = 0; k < 6; k++) {
      const a = ((k + 0.3) * Math.PI) / 3;
      l.line([cx, cy], [cx + Math.cos(a) * r, cy + Math.sin(a) * r], 1.2, TIN[3]);
    }
  });
  for (let k = 0; k < 6; k++) {
    const a = ((k + 0.3) * Math.PI) / 3;
    const [x, y] = [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
    part(b, (l) => {
      l.box(x - 3.4, y, x + 3.4, y + 4.6, [REDS, BLUES, GREENS][k % 3][2]);
      l.box(x - 3.8, y - 2.4, x + 3.8, y - 0.6, SNOWR[4]);
    });
  }
  part(b, (l) => l.ball([cx, cy], [3, 3], REDS));
  shadow(b, 17, 56, 14);
  fir(b, 17, 55, 46, { snow: 0.16, lights: true });
  shadow(b, 22, 68, 18);
  booth(b, 21, 68, 27, REDS);
  shadow(b, 54, 69, 17);
  booth(b, 53, 69, 25, BLUES);
};

/** A booth `w` px wide with a lit counter and a snowy gable. */
function booth(b: Layer, x: number, y: number, w: number, trim: C[]) {
  part(b, (l) => {
    l.fill(x - w / 2, y - w * 0.55, x + w / 2, y, (p) => pick(PLANKS, 0.72 - (p - x) / w / 1.6));
    l.fill(x - w * 0.4, y - w * 0.52, x + w * 0.4, y - w * 0.24, (_, v) =>
      pick(ramp("f59e42 fde68a fffbe0"), 0.9 - (v - y + w * 0.52) / w / 0.4),
    );
    for (let k = -2; k <= 2; k++)
      l.ball([x + k * w * 0.16, y - w * 0.27], [1.6, 1.6], [REDS, GREENS, BLUES][(k + 2) % 3]);
    l.fill(x - w / 2, y - w * 0.2, x + w / 2, y - 1, (p) =>
      Math.floor((p + 90) / 3) % 2 ? trim[2] : hex("eef4f8"),
    );
  });
  part(b, (l) =>
    l.fill(x - w * 0.66, y - w * 0.95, x + w * 0.66, y - w * 0.5, (p, v) => {
      const half = ((v - y + w * 0.95) / (w * 0.45)) * w * 0.66;
      return Math.abs(p - x) > half
        ? null
        : Math.abs(p - x) > half - 2
          ? trim[3]
          : pick(SNOWR, 0.95 - (p - x) / w / 2);
    }),
  );
}
