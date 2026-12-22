import { GOLD, INK, type Layer, OUT, PINK, SNOWR, hex, part, pick } from "./brush";
import { BLUE, FACE, RED, eye } from "./features";
import { FROM, type Paint } from "./tones";

/** The jester's face: teeth and staring eyes, or a smile. */
function grin(l: Layer, calm: boolean) {
  for (const x of [-4, 2]) {
    if (calm) eye(l, x, -32, true);
    else {
      l.ball([x + 0.5, -32.5], [1.9, 1.9], [hex("ffffff")]);
      l.box(x + (x < 0 ? 1 : 0), -33, x + (x < 0 ? 1 : 0), -32, OUT);
    }
  }
  l.dot(-0.5, -31, hex("c8423b"), 2);
  if (calm)
    for (const [x, y] of [
      [-3, -30],
      [-2, -29],
      [-1, -28],
      [0, -28],
      [1, -28],
      [2, -29],
      [3, -30],
    ])
      l.dot(x, y, OUT);
  else {
    l.box(-3, -30, 3, -29, OUT);
    for (const x of [-2, 0, 2]) l.dot(x, -30, hex("ffffff"));
  }
}

/** The jester sprung out of his box. */
const jester =
  (calm: boolean, frame: number): Paint =>
  (b) => {
    const cap = calm ? [PINK, PINK] : [RED, BLUE];
    part(b, (l) => {
      for (let k = 0; k < 5; k++)
        l.box(-3 + (k % 2), -17 - k * 2, 2 + (k % 2), -17 - k * 2, SNOWR[k % 2 ? 1 : 3]); // spring
    });
    part(b, (l) => {
      for (const s of [-1, 1]) {
        const at = [s * 11, calm ? -36 - (frame === Number(s > 0) ? 3 : 0) : -29] as const;
        l.line([s * 4, -27], at, 3, cap[s > 0 ? 1 : 0][1]);
        l.ball(at, [2.2, 2.2], SNOWR, FROM);
      }
      l.fill(-6, -29, 6, -25, (x) => cap[x > 0 ? 1 : 0][2]);
      l.ball([0, -33], [6, 5.4], FACE, FROM);
      grin(l, calm);
    });
    part(b, (l) => {
      for (const s of [-1, 1]) {
        l.line([s * 2, -38], [s * 7, -42], 5, cap[s > 0 ? 1 : 0][2]);
        l.line([s * 7, -42], [s * 11, -38], 3, cap[s > 0 ? 1 : 0][1]);
        l.ball([s * 11.5, -36], [1.7, 1.7], GOLD, FROM);
      }
      l.box(-6, -38, 6, -37, SNOWR[3]);
    });
  };

/** The striped box, leaning `tilt` px as it rattles; `up`, the jester has sprung out. */
export const jack =
  (tilt: number, up: boolean, calm = false, frame = 0): Paint =>
  (b) => {
    if (up) jester(calm, frame)(b);
    part(b, (l) => {
      const lean = (y: number) => (tilt * (y + 14)) / -14 + tilt;
      l.fill(-12, -15, 12, 0, (x, y) => {
        const u = x - lean(y);
        if (Math.abs(u) > 9) return null;
        if (y > -1 || Math.abs(u) > 8) return GOLD[1];
        return Math.floor((u + y + 40) / 4) % 2
          ? pick(calm ? PINK : BLUE, 0.6 + u / 24)
          : SNOWR[u > 0 ? 3 : 2];
      });
      l.ball([lean(-7), -7], [3.4, 3.4], GOLD, FROM);
      l.box(lean(-7) - 1, -8, lean(-7), -6, OUT); // a question on its front: no ribbon, so nobody takes it for a present
      if (!up) {
        l.box(-10 + tilt, -17, 10 + tilt, -15, calm ? PINK[1] : BLUE[1]);
        l.box(-10 + tilt, -17, 10 + tilt, -17, GOLD[2]);
      }
    });
    part(b, (l) => {
      l.line([10, -8], [13, -8], 1, INK[3]);
      l.line([13, -8], [13, tilt ? -12 : -5], 1, INK[3]);
      l.ball([13, tilt ? -13 : -4], [1.6, 1.6], RED, FROM);
    });
  };
