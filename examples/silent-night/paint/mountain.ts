import { type C, SNOWR, hex, part, pick, ramp, shade } from "./brush";
import { ROCK, ibex, marmot, rescuer } from "./herd";
import { BLUES, FROM, ICY, PLANKS, type Paint, REDS, TIN, boards, capped, looks, moved, post } from "./tones";

// What stands about on the snowy mountain, its foot at (0, 0). A key's last digit is its look, `~n` a frame of its move.

const LIT = ramp("f59e42 fdc35a fde68a fff6d6");

/** A low hut of dark beams under a deep roof of snow, held down by stones, its windows lit. */
const chalet =
  (shutters: C[]): Paint =>
  (b) => {
    part(b, (l) => {
      l.fill(-19, -9, 19, 0, (x, y) =>
        Math.floor(x + 60 + (y > -5 ? 3 : 0)) % 7 < 1 || Math.floor(y + 20) % 4 === 0
          ? ROCK[1]
          : pick(ROCK, 0.7 - x / 70),
      );
      boards(l, [-19, -23, 19, -9], ramp("3f2618 5c3a24 7d5233 a87850"), 4);
      l.box(-4, -13, 3, 0, hex("2c1a10"));
      l.fill(-3, -12, 2, 0, (x) => pick(shutters, 0.6 + x / 14));
      l.dot(1.4, -5, hex("ffffff"), 1.4);
      for (const x0 of [-14, 8]) {
        l.fill(x0, -19, x0 + 6, -13, (x, y) =>
          Math.round(x) === x0 + 3 || Math.round(y) === -16 ? hex("5c3a24") : pick(LIT, 0.95 - (y + 19) / 14),
        );
        for (const s of [x0 - 3, x0 + 7]) l.box(s, -20, s + 1.4, -12, shutters[2]);
      }
      l.fill(-9, -32, 9, -23, (x, y) =>
        Math.abs(x) < (y + 34) * 0.9 ? pick(ramp("3f2618 5c3a24 7d5233"), 0.6 - x / 30) : null,
      );
      l.ball([0, -27], [2.4, 2.4], LIT, [0, 0]);
    });
    part(b, (l) => {
      l.box(9, -45, 14, -32, ROCK[1]);
      l.box(9, -45, 10, -32, ROCK[3]);
      l.box(8, -47, 15, -45, SNOWR[4]);
    });
    part(b, (l) =>
      l.fill(-27, -43, 27, -20, (x, y) => {
        const top = -42 + Math.abs(x) * 0.66;
        if (y < top || y > top + 8.4 + Math.sin(x * 0.7) * 0.9) return null;
        return y > top + 7 ? SNOWR[1] : pick(SNOWR, 0.95 - (y - top) / 16 - x / 110);
      }),
    );
    for (const [x, y] of [
      [-15, -33],
      [-6, -39],
      [16, -32],
    ])
      part(b, (l) => l.ball([x, y], [2.8, 1.8], ROCK, FROM));
    for (let k = 1; k < 10; k++)
      if (k !== 5)
        b.line(
          [-25 + k * 5, -16 - 15 * (1 - Math.abs(k - 5) / 5)],
          [-25 + k * 5, -14 - 15 * (1 - Math.abs(k - 5) / 5) + ((k * 5) % 3)],
          1.2,
          ICY[3],
        );
    capped(b, -20, -6, 0, 2.4);
    capped(b, 5, 20, 0, 2.4);
    shade(b, 0, 0, 24);
  };

/** A rock standing out of the snow, facet by facet, its ledges white: `tall` px at each of its tops. */
const crag =
  (tops: [x: number, tall: number, half: number][]): Paint =>
  (b) => {
    for (const [cx, tall, half] of tops)
      part(b, (l) =>
        l.fill(cx - half, -tall, cx + half, 0, (x, y) => {
          const t = Math.max(0, (y + tall) / tall); // a scaled picture samples a little above the top
          const u = (x - cx) / half;
          const edge = 0.16 + t ** 0.7 * 0.84 + Math.sin(y * 0.7 + cx) * 0.05;
          if (Math.abs(u) > edge) return null;
          const facet = Math.floor((x - cx) * 0.21 + Math.sin(y * 0.16 + cx) * 1.3 + 9);
          const ledge = (y + tall + facet * 6.3) % 15;
          if (t < 0.24 + Math.sin(x * 1.1) * 0.06) return pick(SNOWR, 0.95 - u * 0.4);
          if (ledge < 3 - Math.abs(u) && facet % 2) return pick(SNOWR, 0.8 - u * 0.3);
          return pick(ROCK, 0.62 - u * 0.42 + (facet % 3) * 0.13 - t * 0.12);
        }),
      );
    const wide = Math.max(...tops.map(([x, , half]) => Math.abs(x) + half));
    part(b, (l) => {
      for (let x = -wide; x <= wide; x += 5) l.ball([x, -0.6], [4.6, 2.4 + Math.sin(x) * 0.8], SNOWR, FROM);
    });
    shade(b, 0, 0, wide + 2);
  };

/** Flat stones piled up to mark the path, a pennant stuck in the top. */
const cairn: Paint = (b) => {
  for (const [x, y, w] of [
    [0, -3, 11],
    [-1, -8, 9],
    [1, -12.6, 7],
    [0, -16.6, 5],
    [0.6, -20, 3.4],
  ])
    part(b, (l) => {
      l.ball([x, y], [w, 3], ROCK, FROM);
      l.fill(x - w * 0.7, y - 3, x + w * 0.7, y - 1.6, (p) => (Math.abs(p - x) < w * 0.7 ? SNOWR[4] : null));
    });
  part(b, (l) => {
    l.box(0, -35, 1, -21, PLANKS[2]);
    l.fill(1, -35, 10, -29, (x, y) =>
      Math.abs(y + 32) < 3.4 - (x - 1) * 0.34 ? pick(REDS, 0.8 - (x - 1) / 16) : null,
    );
  });
  shade(b, 0, 0, 13);
};

/** A pylon of the chair lift, an empty chair swinging under its cable. */
const lift =
  (side: number): Paint =>
  (b) => {
    part(b, (l) => {
      for (const s of [-1, 1]) l.line([s * 6, 0], [s * 1.4, -62], 2, TIN[s > 0 ? 1 : 2]);
      for (let k = 0; k < 6; k++)
        l.line([-5.4 + k * 0.7, -6 - k * 9.4], [4.6 - k * 0.7, -13 - k * 9.4], 1, TIN[2]);
      l.box(-15, -65, 15, -63, TIN[3]);
      for (const x of [-15, 11]) l.ball([x + 2, -62], [2.4, 2.4], TIN, FROM);
    });
    capped(b, -14, 14, -65, 2.6);
    b.line([-25, -61], [25, -59], 1, hex("1c2438"));
    const at = (y: number): number => 14 + side * (y / 22) * 1.8;
    part(b, (l) => {
      l.line([at(0), -60], [at(16), -44], 1.4, TIN[3]);
      l.box(at(16) - 6, -45, at(16) + 6, -43.6, TIN[4]);
      for (const s of [-6, 6]) l.line([at(16) + s, -44], [at(28) + s, -31], 1.2, TIN[3]);
      l.fill(at(24) - 7, -39, at(24) + 7, -34, (x, y) =>
        Math.round(y) === -37 ? REDS[0] : pick(REDS, 0.7 - (x - 14) / 30),
      );
      l.box(at(28) - 7, -32, at(28) + 7, -30, REDS[1]);
      l.box(at(28) - 7, -33, at(28) + 7, -32, SNOWR[4]);
    });
    capped(b, -8, 8, 0, 3);
    shade(b, 0, 0, 10);
  };

/** Two slalom poles, a cloth between them that flutters. */
const gate =
  (cloth: C[]) =>
  (side: number): Paint =>
  (b) => {
    part(b, (l) => {
      for (const x of [-9, 9])
        l.fill(x - 0.9, -31, x + 0.8, 0, (_, y) => ((y + 60) % 8 < 4 ? cloth[2] : SNOWR[4]));
      l.fill(-8, -29, 8, -17, (x, y) => {
        const wave = Math.sin(x * 0.6 + side * 1.6) * 0.8;
        return y + wave < -28 || y + wave > -18
          ? null
          : Math.abs(y + wave + 23) < 1.6
            ? SNOWR[4]
            : pick(cloth, 0.66 + Math.sin(x * 0.6 + side * 1.6) * 0.24);
      });
    });
    for (const x of [-9, 9]) part(b, (l) => l.ball([x, -0.4], [3.4, 1.8], SNOWR, FROM));
    shade(b, 0, 0, 12);
  };

/** Skis and poles stood in a rack. */
const skirack: Paint = (b) => {
  part(b, (l) => {
    for (const x of [-15, 14]) post(l, x, -17);
    l.box(-16, -15, 15, -13, PLANKS[3]);
    l.box(-16, -5, 15, -4, PLANKS[1]);
  });
  [REDS, BLUES, ramp("1a3d2a 2a5f3a 4a8f4e 7ab86a"), REDS].forEach((tone, k) => {
    const x = -11 + k * 7;
    part(b, (l) => {
      for (const d of [0, 2.6]) {
        l.line([x + d, 0], [x + d + 1.4, -29], 1.8, tone[d ? 1 : 2]);
        l.dot(x + d + 2, -30.6, tone[3], 2);
        l.dot(x + d + 0.8, -15, hex("f4f0e8"), 1.8);
      }
    });
  });
  capped(b, -16, 15, 0, 2);
  shade(b, 0, 0, 18);
};

/** A spyglass on a stand for the view over the valley. */
const spyglass: Paint = (b) => {
  part(b, (l) => {
    l.fill(-3, -4, 3, 0, (x) => pick(TIN, 0.6 - x / 10));
    l.box(-1, -17, 1, -4, TIN[2]);
  });
  part(b, (l) => {
    for (let k = 0; k <= 1; k += 0.03)
      l.ball([-9 + k * 19, -19 - k * 7], [3 + k * 1.8, 3 + k * 1.8], BLUES, FROM);
    l.ball([10.6, -26.2], [3.4, 4.4], [ICY[1], ICY[3]], FROM);
    l.ball([-10, -18.6], [1.8, 2.4], TIN, FROM);
  });
  part(
    b,
    (l) => {
      for (let k = 0; k <= 1; k += 0.05) l.ball([-6 + k * 14, -23 - k * 7], [2.2, 1.3], SNOWR, FROM);
    },
    null,
  );
  capped(b, -4, 4, 0, 2.4);
  shade(b, 0, 0, 9);
};

/** A waterfall frozen down a ledge, blue in its folds. */
const icefall: Paint = (b) => {
  crag([
    [-15, 34, 10],
    [16, 30, 9],
  ])(b);
  part(b, (l) =>
    l.fill(-13, -38, 13, 0, (x, y) => {
      const fold = Math.sin(x * 1.25) + Math.sin(x * 0.55 + 1) * 0.6;
      const [top, foot] = [-36 + Math.abs(x) * 0.4, -3 + fold * 2.4];
      if (y < top || y > foot) return null;
      return y < top + 3
        ? SNOWR[4]
        : pick(ICY, 0.52 + fold * 0.24 - (y + 36) / 160 + ((y + x * 3) % 11 < 1 ? 0.3 : 0));
    }),
  );
  part(b, (l) => {
    l.ball([0, -1], [14, 3], ICY, FROM);
    for (const [x, tall] of [
      [-8, 7],
      [-1, 5],
      [7, 8],
    ])
      l.fill(x - 2, -tall, x + 2, -1, (p, y) =>
        Math.abs(p - x) < (y + tall) * 0.36 ? pick(ICY, 0.8 - (p - x) / 6) : null,
      );
  });
  shade(b, 0, 0, 24);
};

export const MOUNTAIN: [string, Paint][] = [
  ...looks("chalet", [chalet(REDS), chalet(BLUES)]),
  ...looks("crag", [
    crag([
      [-9, 34, 12],
      [6, 48, 15],
      [17, 20, 9],
    ]),
    crag([
      [7, 30, 12],
      [-6, 40, 14],
    ]),
    crag([[0, 19, 15]]),
  ]),
  ["cairn", cairn],
  ...moved("lift", lift),
  ...looks(
    "gate",
    [REDS, BLUES].map((tone) => gate(tone)(0)),
  ),
  ...[REDS, BLUES].flatMap((tone, k): [string, Paint][] => [
    [`gate-${k}~1`, gate(tone)(1)],
    [`gate-${k}~2`, gate(tone)(-1)],
  ]),
  ["skirack", skirack],
  ...moved("marmot", marmot),
  ...moved("ibex", ibex),
  ...moved("rescuer", rescuer),
  ["spyglass", spyglass],
  ["icefall", icefall],
];
