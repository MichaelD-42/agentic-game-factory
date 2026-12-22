import { type At, type Layer, SNOWR, hex, part, pick, shadow } from "./brush";
import { ROCK } from "./herd";
import { fir } from "./things";
import { PLANKS } from "./tones";

/** The snowy mountain on the road's map: two peaks, a lit hut under them and a ski track down between the firs. */
export const peaks = (b: Layer) => {
  const peak = (x: number, y: number, tall: number, half: number) =>
    part(b, (l) =>
      l.fill(x - half, y - tall, x + half, y, (p, v) => {
        const t = (v - y + tall) / tall;
        const u = (p - x) / half;
        if (Math.abs(u) > t + Math.sin(v * 0.9) * 0.03) return null;
        const snowline = 0.44 + Math.sin(p * 0.8) * 0.09 + Math.sin(p * 0.31) * 0.07;
        const lit = u + Math.sin(v * 0.4) * 0.12 < 0.06;
        return t < snowline || Math.sin(p * 0.5 - v * 0.7) > 0.72
          ? pick(SNOWR, lit ? 0.95 : 0.42)
          : pick(ROCK, (lit ? 0.72 : 0.3) - t * 0.1);
      }),
    );
  peak(54, 56, 40, 25);
  peak(28, 60, 54, 31);
  const track = (k: number): At => [30 + Math.sin(k * 7) * (3 + k * 9), 40 + k * 30];
  part(b, (l) => l.ball([38, 62], [33, 10], SNOWR, [-0.4, -0.7]), null);
  for (let k = 0; k <= 1; k += 0.012) {
    const [x, y] = track(k);
    b.dot(x, y, SNOWR[1], 1.2);
    b.dot(x + 3, y, SNOWR[1], 1.2);
  }
  for (const [x, y, h] of [
    [9, 62, 25],
    [68, 61, 22],
    [15, 70, 19],
  ]) {
    shadow(b, x, y, h * 0.3);
    fir(b, x, y, h, { far: false, snow: 0.55 });
  }
  shadow(b, 54, 70, 14);
  part(b, (l) => {
    l.fill(43, 59, 65, 70, (x, y) =>
      Math.floor(y) % 4 === 0 ? PLANKS[0] : pick(PLANKS, 0.62 - (x - 54) / 50),
    );
    for (const x of [46, 58]) l.box(x, 62, x + 3.4, 65.4, hex("fde68a"));
    l.box(52, 62, 55.4, 70, hex("3f2818"));
  });
  part(b, (l) =>
    l.fill(38, 48, 70, 62, (x, y) => {
      const top = 48 + Math.abs(x - 54) * 0.62;
      return y < top || y > top + 5 ? null : pick(SNOWR, 0.95 - (x - 54) / 50 - (y - top) / 20);
    }),
  );
};
