import { type C, GOLD, OUT, SNOWR, WOOD, hex, part, pick, ramp, shade } from "./brush";
import { BLUES, FLAME, FROM, GREENS, type Paint, PLANKS, REDS, TIN, boards, capped } from "./tones";

// What turns on the Christmas market: the candle pyramid, the little big wheel and the barrel organ. `side` is the frame; in
// each every part stands a third of its way on to the next, so three frames in turn go round without a jump.

const PINE = ramp("8a5c34 b98a58 dcb27c f4dcb0");

/** A Christmas pyramid: three floors of little figures under a windmill the candles turn. */
export const pyramid =
  (side: number): Paint =>
  (b) => {
    const floors = [
      [20, 0],
      [15, -15],
      [10, -28],
    ];
    for (const [half, y] of floors) {
      part(b, (l) => {
        for (const s of [-1, 1]) l.box(s * (half - 3) - 0.8, y - 14, s * (half - 3) + 0.6, y - 3, PINE[1]);
        l.box(-1.2, y - 14, 1, y - 3, PINE[0]);
        l.fill(-half, y - 4, half, y, (x) => pick(PINE, 0.7 - x / half / 3));
      });
      for (let k = -1; k <= 1; k++) {
        const x = (k + side / 3) * half * 0.5;
        const coat = [REDS, GREENS, BLUES][Math.round(-y / 14)];
        part(b, (l) => {
          l.box(x - 1.5, y - 8.4, x + 1.3, y - 4, coat[2]);
          l.ball([x, y - 9.6], [1.7, 1.7], ramp("e8a77f f8cba4"), FROM);
        });
      }
      for (const s of [-1, 1]) {
        part(b, (l) => l.box(s * half - 1, y - 8, s * half + 0.8, y - 3, hex("f4ecf4")));
        b.ball([s * half + side * 0.4, y - 10], [1.3, 2.4], FLAME, [0, 0.6]);
      }
    }
    part(b, (l) => {
      l.box(-0.8, -50, 0.6, -40, PINE[0]);
      for (let k = 0; k < 6; k++) {
        const a = ((k + 0.5 + side / 3) * Math.PI) / 3;
        l.line([0, -50], [Math.cos(a) * 21, -50 + Math.sin(a) * 4.4], 3.2, PINE[Math.sin(a) > 0 ? 3 : 1]);
      }
      l.ball([0, -51], [2.4, 2], REDS, FROM);
    });
    capped(b, -18, 18, 0, 1.4);
    shade(b, 0, 0, 23);
  };

/** A big wheel small enough for a market: six gondolas, a spoke further on each frame. */
export const ferris =
  (side: number): Paint =>
  (b) => {
    const [cy, r] = [-31, 23];
    part(b, (l) => {
      for (const s of [-1, 1]) l.line([0, cy], [s * 14, -1], 3, REDS[s > 0 ? 1 : 2]);
      l.box(-18, -3, 18, 0, PLANKS[2]);
      l.box(-18, -3, 18, -3, PLANKS[4]);
    });
    part(b, (l) => {
      for (let a = 0; a < Math.PI * 2; a += 0.03)
        for (const [ring, tone] of [
          [r, TIN[4]],
          [r - 4, TIN[2]],
        ])
          l.dot(Math.cos(a) * ring, cy + Math.sin(a) * ring, tone, 1.6);
      for (let k = 0; k < 6; k++) {
        const a = ((k + side / 3) * Math.PI) / 3;
        l.line([0, cy], [Math.cos(a) * r, cy + Math.sin(a) * r], 1.4, TIN[3]);
      }
    });
    for (let k = 0; k < 6; k++) {
      const a = ((k + side / 3) * Math.PI) / 3;
      const [x, y] = [Math.cos(a) * r, cy + Math.sin(a) * r];
      part(b, (l) => {
        l.fill(x - 4, y + 1, x + 4, y + 6, (p, v) =>
          Math.abs(p - x) > 4.2 - (v - y - 1) * 0.35 ? null : pick(REDS, 0.8 - (p - x) / 12),
        );
        l.fill(x - 4.4, y - 4, x + 4.4, y - 1, (p, v) =>
          Math.abs(p - x) < 1.4 + (v - y + 4) ? SNOWR[4] : null,
        );
        for (const s of [-1, 1]) l.box(x + s * 3 - 0.4, y - 1, x + s * 3 + 0.2, y + 1, TIN[1]);
      });
      const l = (k * Math.PI) / 3 + 0.5;
      b.dot(Math.cos(l) * (r - 2), cy + Math.sin(l) * (r - 2), k % 2 ? hex("ffc8a0") : hex("a8e8ff"), 2);
    }
    part(b, (l) => l.ball([0, cy], [3.6, 3.6], [...REDS, hex("fff0e0")], FROM));
    capped(b, -18, 18, 0, 1.6);
    shade(b, 0, 0, 22);
  };

/** A barrel organ on its cart, pipes in a row, the crank going round. */
export const organ =
  (side: number): Paint =>
  (b) => {
    part(b, (l) => {
      for (const s of [-1, 1]) {
        l.ball([s * 9, -4], [4.4, 4.4], WOOD, FROM);
        l.ball([s * 9, -4], [1.4, 1.4], [GOLD[2]]);
      }
    });
    part(b, (l) => {
      l.fill(-14, -27, 14, -6, (x) => pick(REDS, 0.66 - x / 44));
      l.fill(-11, -24, 11, -13, (x, y) =>
        Math.abs(x) + Math.abs(y + 18.5) * 1.6 < 14 ? hex("2a1420") : null,
      );
      boards(l, [-15, -8, 15, -6], PLANKS, 9);
    });
    for (let k = 0; k < 6; k++) pipe(b, -8 + k * 3.2, 5 + Math.abs(2.5 - k) * 1.3);
    part(b, (l) => {
      l.fill(-15, -31, 15, -27, (x, y) =>
        y > -30 + Math.abs(Math.sin(x * 0.42)) * 1.8 ? pick(GREENS, 0.8 - x / 40) : null,
      );
    });
    const [x, y] = [18 + side * 1.6, -16 + (side ? 2 : -2)];
    part(b, (l) => {
      l.line([14, -16], [x, y], 1.8, TIN[2]);
      l.ball([x, y], [1.9, 1.9], WOOD, FROM);
    });
    capped(b, -13, 13, -31, 2);
    capped(b, -12, 12, 0, 1.4);
    shade(b, 0, 0, 17);
  };

/** One of its pipes, `short` px off the longest. */
function pipe(b: Parameters<Paint>[0], x: number, short: number) {
  const tones: C[] = ramp("7a8aa8 aebcd4 e6edf4");
  b.fill(x - 1, -26 + short, x + 1, -13, (p) => pick(tones, 0.7 - (p - x) / 3));
  b.dot(x - 0.5, -16, OUT, 1.2);
  b.dot(x - 0.5, -26 + short, SNOWR[4], 1.2);
}
