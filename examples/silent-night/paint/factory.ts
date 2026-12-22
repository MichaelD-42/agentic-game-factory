import { type C, INK, type Layer, SNOWR, hex, part, pick, ramp } from "./brush";
import { blocks, jack, robot, rocker, toys } from "./playroom";
import { BLUES, BRASS, FROM, GREENS, PLANKS, type Paint, REDS, SILK, TIN, boards, looks } from "./tones";

// What stands about in the toy factory, its foot at (0, 0).

// the toy factory
const crate: Paint = (b) =>
  part(b, (l) => {
    boards(l, [-13, -20, 13, 0], PLANKS, 5);
    for (const [x0, y0, x1, y1] of [
      [-13, -20, 13, -18],
      [-13, -2, 13, 0],
      [-13, -20, -11, 0],
      [11, -20, 13, 0],
    ])
      l.box(x0, y0, x1, y1, PLANKS[4]);
    l.line([-10, -17], [10, -3], 2, PLANKS[3]);
    l.line([10, -17], [-10, -3], 2, PLANKS[3]);
    for (const x of [-12, 12]) for (const y of [-19, -1]) l.dot(x, y, PLANKS[0]);
  });

const cog = (l: Layer, x: number, y: number, r: number, tone: C[]) =>
  l.fill(x - r - 3, y - r - 3, x + r + 3, y + r + 3, (p, v) => {
    const d = Math.hypot(p - x, v - y);
    const out = r + (Math.cos(Math.atan2(v - y, p - x) * 8) > 0.1 ? 2.4 : 0);
    return d > out || d < r * 0.3
      ? null
      : d < r * 0.52
        ? tone[0]
        : pick(tone, 0.6 + (p - x) / r / 3.4 - (v - y) / r / 3.4);
  });

const gears: Paint = (b) => {
  part(b, (l) => cog(l, -6, -13, 9.6, TIN));
  part(b, (l) => cog(l, 9, -8, 6.4, ramp("5a3a1c 8a5a2c b98444 dcb27c")));
};

const train =
  (body: C[], cab: C[]): Paint =>
  (b) => {
    part(b, (l) => {
      l.fill(9, -24, 14, -14, (x) => pick(TIN, 0.3 + (x - 9) / 9));
      l.box(8, -25, 15, -23, TIN[1]);
      l.ball([2, -17], [3, 2.6], BRASS);
    });
    part(b, (l) => {
      l.fill(-6, -16, 17, -5, (x, y) =>
        Math.hypot(Math.max(0, x - 13) / 4, (y + 10.5) / 5.8) > 1 ? null : pick(body, 0.7 - (y + 16) / 18),
      );
      for (const x of [-1, 6]) l.box(x, -16, x, -5, BRASS[2]);
    });
    part(b, (l) => {
      l.fill(-18, -23, -6, -5, (x) => pick(cab, 0.55 + (x + 12) / 26));
      l.box(-15, -20, -9, -13, hex("fff6d6"));
      l.box(-20, -25, -4, -23, cab[0]);
    });
    part(b, (l) => {
      l.box(-19, -6, 18, -4, REDS[1]);
      for (const [x, r] of [
        [-13, 4.4],
        [-3, 3.4],
        [5, 3.4],
        [13, 3.4],
      ]) {
        l.ball([x, -r], [r, r], BRASS, FROM);
        l.ball([x, -r], [r * 0.45, r * 0.45], [REDS[1]]);
      }
    });
  };

const paints =
  ([a, c]: C[][]): Paint =>
  (b) => {
    for (const [x, tone, h] of [
      [-8, a, 12],
      [7, c, 12],
    ] as const)
      part(b, (l) => {
        l.fill(x - 6, -h, x + 5, 0, (p) => pick(TIN, 0.62 + (p - x) / 16));
        l.ball([x - 0.5, -h], [6, 2.2], tone);
        l.fill(x - 5, -h, x - 1, -h + 7, (p, y) =>
          y < -h + 3 + Math.abs(((p * 2) % 5) - 1) * 1.4 ? tone[2] : null,
        );
      });
    part(b, (l) => {
      l.line([7, -13], [12, -22], 2, PLANKS[3]);
      l.line([-10, -1], [3, -1], 1, a[1]);
    });
  };

const pipes: Paint = (b) => {
  const tube = (l: Layer, [x0, y0, x1, y1]: readonly [number, number, number, number], tall: boolean) =>
    l.fill(x0, y0, x1, y1, (x, y) =>
      pick(
        TIN,
        tall ? 0.85 - Math.abs((x - x0) / (x1 - x0) - 0.35) : 0.85 - Math.abs((y - y0) / (y1 - y0) - 0.35),
      ),
    );
  part(b, (l) => {
    tube(l, [-13, -26, -8, 0], true);
    tube(l, [-13, -26, 9, -21], false);
    tube(l, [5, -26, 10, -14], true);
    for (const [x0, y0, x1, y1] of [
      [-14, -14, -7, -12],
      [-2, -27, 0, -20],
      [4, -15, 11, -13],
    ])
      l.box(x0, y0, x1, y1, TIN[1]);
  });
  part(b, (l) => {
    l.ball([-1, -8], [6, 6], SNOWR);
    l.ball([-1, -8], [4.4, 4.4], [hex("fffaf0")]);
    l.line([-1, -8], [2, -11], 1, REDS[2]);
  });
  for (const [x, y, r] of [
    [8, -30, 3],
    [12, -34, 2.4],
  ])
    b.ball([x, y], [r, r], [SNOWR[2], SNOWR[3]]);
};

const lever: Paint = (b) => {
  part(b, (l) => {
    l.line([1, -10], [8, -22], 2, TIN[3]);
    l.ball([8.6, -23], [3.2, 3.2], REDS, FROM);
  });
  part(b, (l) => {
    l.fill(-11, -12, 11, 0, (x, y) =>
      y > -4 ? TIN[1] : Math.floor((x + y + 40) / 4) % 2 ? hex("d9a83c") : INK[2],
    );
    l.box(-11, -12, 11, -11, TIN[3]);
    ["e0483e", "5fb870"].forEach((c, k) => l.dot(-7 + k * 5, -3, hex(c), 2));
  });
};

export const FACTORY: [string, Paint][] = [
  ["crate", crate],
  ["gears", gears],
  ["toys", toys],
  ...looks("rocker", [
    rocker(ramp("8a5230 c8864c e8b070 fbd6a0"), GREENS),
    rocker(SNOWR, REDS),
    rocker(ramp("3f2618 6a4028 8f5a38 b98058"), REDS),
  ]),
  ...looks("robot", [robot(TIN), robot(ramp("5a2f16 a8622e d98f4c f4c084"))]),
  ...looks("train", [train(GREENS, REDS), train(BLUES, REDS), train(REDS, GREENS)]),
  ...looks("blocks", [blocks([REDS, GREENS, BLUES]), blocks([GREENS, BLUES, SILK])]),
  ...looks("paints", [paints([REDS, BLUES]), paints([SILK, GREENS])]),
  ["pipes-0", pipes],
  ...looks("jack", [jack(SILK, REDS), jack(REDS, GREENS)]),
  ["lever-0", lever],
];
