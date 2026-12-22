import { type C, type Layer, OUT, SNOWR, hex, part, pick, ramp } from "./brush";
import { BLUES, BRASS, FROM, GREENS, PLANKS, type Paint, REDS, TIN, eye } from "./tones";

// The factory's toys, each foot at (0, 0).

const cube = (l: Layer, x: number, y: number, tone: C[], letter: string) => {
  l.fill(x - 5, y - 10, x + 5, y, (p) => pick(tone, 0.55 + (p - x) / 22));
  const glyph = GLYPHS[letter];
  glyph.forEach((row, v) =>
    row.split("").forEach((c, u) => c === "#" && l.dot(x - 2 + u, y - 8 + v, hex("fffaf0"))),
  );
};

const GLYPHS: Record<string, string[]> = {
  A: [".##.", "#..#", "####", "#..#", "#..#", "#..#"],
  B: ["###.", "#..#", "###.", "#..#", "#..#", "###."],
  C: [".###", "#...", "#...", "#...", "#...", ".###"],
};

export const blocks =
  ([a, c, d]: C[][]): Paint =>
  (b) => {
    part(b, (l) => cube(l, -6, 0, a, "B"));
    part(b, (l) => cube(l, 6, 0, c, "C"));
    part(b, (l) => cube(l, 0, -11, d, "A"));
  };

export const toys: Paint = (b) => {
  const fur = ramp("8a5230 b87a48 dca468 f4cc94");
  part(b, (l) => {
    for (const s of [-1, 1]) l.ball([s * 4.4, -24], [2.4, 2.4], fur, FROM);
    l.ball([0, -10], [6, 6], fur, FROM);
    l.ball([0, -19], [6, 5.4], fur, FROM);
    l.ball([0, -17.4], [2.8, 2.2], ramp("dcb27c f4dcb4 fffaf0"));
    l.dot(-0.5, -18.6, OUT, 2);
    for (const x of [-3, 2]) eye(l, x, -21);
  });
  part(b, (l) =>
    l.fill(-19, -15, -4, 0, (x, y) => {
      const [u, v] = [x + 11.5, y + 7];
      return Math.hypot(u, v) > 7
        ? null
        : pick(Math.floor((Math.atan2(v, u) + 4) * 1.6) % 2 ? REDS : SNOWR, 0.7 + (-v + u * 0.4) / 18);
    }),
  );
  part(b, (l) => cube(l, 12, 0, BLUES, "A"));
  part(b, (l) => cube(l, 1, 0, GREENS, "B"));
};

export const rocker =
  (coat: C[], saddle: C[]): Paint =>
  (b) => {
    part(b, (l) =>
      l.fill(-16, -7, 16, 1, (x, y) => {
        const d = Math.hypot(x, (y + 22) * 1) - 21;
        return d > -1.4 && d < 1.6 ? pick(saddle, 0.6 + x / 40) : null;
      }),
    );
    part(b, (l) => {
      l.line([-11, -17], [-15, -9], 3, PLANKS[0]);
      for (const [x, t] of [
        [-7, -9],
        [7, 9],
      ])
        l.line([x, -11], [t, -3], 3.4, coat[1]);
      l.ball([0, -14], [10, 5], coat, FROM);
      l.line([8, -16], [11, -25], 6, coat[2]);
      l.ball([14, -25], [5, 3.4], coat, FROM);
      l.line([10, -28], [9, -31], 2, coat[2]);
      l.line([7, -28], [5, -18], 2.6, PLANKS[0]);
      eye(l, 13, -27);
      l.dot(17, -24, OUT);
    });
    part(b, (l) => l.ball([-1, -18.6], [4.4, 2.6], saddle, FROM));
  };

export const robot =
  (tin: C[]): Paint =>
  (b) => {
    part(b, (l) => {
      l.line([0, -28], [0, -32], 1, TIN[1]);
      l.ball([0, -32], [1.7, 1.7], REDS);
      for (const s of [-1, 1]) {
        l.line([s * 8, -15], [s * 11, -8], 2.6, tin[1]);
        l.ball([s * 11, -7], [2, 2], tin);
        l.box(s * 4 - 3, -4, s * 4 + 2, 0, tin[0]);
      }
    });
    part(b, (l) => {
      l.fill(-8, -17, 7, -4, (x, y) => pick(tin, 0.6 + x / 26 - (y + 17) / 44));
      l.box(-5, -14, 4, -8, tin[0]);
      ["e0483e", "fde68a", "5fb870"].forEach((c, k) => l.dot(-4 + k * 3, -12, hex(c), 2));
    });
    part(b, (l) => {
      l.fill(-7, -28, 6, -18, (x, y) => pick(tin, 0.72 + x / 26 - (y + 28) / 40));
      for (const x of [-5, 2]) {
        l.box(x, -25, x + 2, -23, hex("fff6d6"));
        l.dot(x + 1, -24, OUT);
      }
      l.box(-3, -21, 2, -20, tin[0]);
    });
  };

export const jack =
  (box: C[], hat: C[]): Paint =>
  (b) => {
    part(b, (l) => {
      for (let k = 0; k < 4; k++) l.box(-3, -15 - k * 2.4, 2, -14.4 - k * 2.4, TIN[k % 2 ? 2 : 3]);
    });
    part(b, (l) => {
      for (const s of [-1, 1]) {
        l.line([s * 2, -33], [s * 8, -36], 3.4, hat[s > 0 ? 2 : 1]);
        l.ball([s * 9, -34], [1.7, 1.7], BRASS);
      }
      l.ball([0, -27], [6, 5.4], ramp("eeb08a fcd2ae ffe4c8"), FROM);
      l.fill(-6, -34, 6, -29, (x, y) =>
        Math.hypot(x / 6.4, (y + 28) / 6) < 1 ? pick(hat, 0.6 + x / 20) : null,
      );
      for (const x of [-3, 2]) eye(l, x, -28);
      l.ball([0, -26], [1.6, 1.6], REDS);
      l.box(-2, -24, 2, -24, hex("8a2a2a"));
    });
    part(b, (l) => {
      l.fill(-10, -13, 9, 0, (x) => pick(box, 0.55 + x / 40));
      l.box(-10, -13, 9, -12, box[0]);
      l.box(-3, -9, 2, -4, hex("fffaf0"));
      l.box(-1, -8, 0, -5, REDS[2]);
      l.line([10, -7], [13, -7], 1.4, TIN[3]);
      l.line([13, -7], [13, -10], 1.4, TIN[3]);
    });
  };
