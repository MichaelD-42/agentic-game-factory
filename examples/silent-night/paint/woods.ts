import { PETS } from "./pets";
import { FOX, HARE, fox, hare, leveret, owl } from "./animals";
import { type C, GOLD, OUT, RED, SNOWR, hex, part, pick, ramp, shade } from "./brush";
import { HAT, melted } from "./snowmen";
import {
  BLUES,
  FLAME,
  FROM,
  GREENS,
  PLANKS,
  type Paint,
  REDS,
  TIN,
  boards,
  capped,
  post,
  looks,
  moved,
} from "./tones";

// What stands about in the woods, its foot at (0, 0). A key's last digit is its look, `~n` a frame of its move.

const campfire =
  (side: number): Paint =>
  (b) => {
    part(b, (l) => {
      for (let k = -3; k <= 3; k++) l.ball([k * 3.6, -1.6 + Math.abs(k) * -0.2], [2.4, 1.9], TIN, FROM);
      l.line([-8, -2.6], [7, -6], 3, PLANKS[2]);
      l.line([8, -2.6], [-7, -6], 3, PLANKS[1]);
    });
    part(
      b,
      (l) =>
        l.fill(-8, -22, 8, -3, (x, y) => {
          const t = (-3 - y) / 19;
          const sway = Math.sin(y / 2.4) * side * 1.4 * t + side * t * 1.6;
          const half = 6.8 * (1 - t) ** 0.8 * (0.86 + 0.24 * Math.sin((x + 9) * 1.4 + side));
          return Math.abs(x - sway) < half ? pick(FLAME, 1.05 - t * 0.75 - Math.abs(x - sway) / 9) : null;
        }),
      hex("b8401c"),
    );
  };

const signpost: Paint = (b) => {
  part(b, (l) => post(l, 0, -22));
  part(b, (l) => {
    boards(l, [-10, -23, 8, -17]);
    l.line([9, -21.5], [11, -20], 3, PLANKS[3]);
    l.box(-7, -20, 4, -20, PLANKS[0]);
  });
  part(b, (l) => {
    boards(l, [-7, -14, 10, -9]);
    l.line([-8, -12.4], [-10, -11.4], 3, PLANKS[2]);
    l.box(-3, -12, 7, -12, PLANKS[0]);
  });
  part(b, (l) => capped(l, -10, 8, -23, 2), null);
  capped(b, -6, 6, 0, 2);
};

const sled =
  (seat: C[]): Paint =>
  (b) => {
    part(b, (l) => {
      l.line([-14, -1.4], [12, -1.4], 1.6, TIN[3]);
      l.line([12, -1.4], [16, -6], 1.6, TIN[3]);
      l.line([16, -6], [14, -9], 1.6, TIN[3]);
      for (const x of [-9, 0, 8]) l.box(x, -6, x + 1, -2, PLANKS[2]);
    });
    part(b, (l) => {
      boards(l, [-14, -10, 13, -6], seat, 3);
      capped(l, -13, -4, -10, 1);
    });
    part(b, (l) => l.line([14, -8], [20, -3], 1, hex("d9c4a8")), null);
  };

const woodpile: Paint = (b) => {
  part(b, (l) => {
    for (let row = 0; row < 4; row++)
      for (let k = 0; k < 6 - row; k++) {
        const [x, y] = [-14 + row * 2.9 + k * 5.7, -3 - row * 5];
        l.ball([x, y], [3, 2.8], ramp("6b4630 b98a58 dcb27c f0d4a4"), FROM);
        l.dot(x, y, PLANKS[1], 1.6);
      }
  });
  part(b, (l) => capped(l, -7, 7, -20, 4));
};

const feeder =
  (roof: C[], bird: C[]): Paint =>
  (b) => {
    part(b, (l) => post(l, 0, -18));
    part(b, (l) => {
      boards(l, [-9, -19, 9, -16]);
      for (const x of [-7, 6]) l.box(x, -26, x + 1, -19, PLANKS[2]);
    });
    part(b, (l) => {
      l.ball([0.4, -21.6], [3.4, 2.8], bird, FROM);
      l.ball([2.8, -23.6], [2.2, 2], bird, FROM);
      l.dot(3, -24, OUT);
      l.dot(5.4, -23.4, hex("f5a43a"), 1.4);
      l.line([-2, -21.6], [-5.4, -23], 1.6, bird[0]);
    });
    part(b, (l) => {
      l.fill(-12, -33, 12, -26, (x, y) =>
        Math.abs(x) < 3 + (y + 33) * 1.4 ? pick(roof, 0.5 + x / 26) : null,
      );
      l.fill(-10, -34, 10, -29, (x, y) =>
        Math.abs(x) < 3 + (y + 34) * 1.2 ? pick(SNOWR, 0.9 - (y + 34) / 14) : null,
      );
    });
    capped(b, -5, 5, 0, 2);
  };

const angel: Paint = (b) => {
  const dent = ramp("7f9ac4 93abd0 a9bfe0");
  b.fill(-17, -24, 17, 1, (x, y) => {
    const head = Math.hypot(x, y + 20) < 4.4;
    const body = Math.abs(x) < 3 + Math.max(0, y + 11) * 0.8 && y > -17 && y < 0;
    const reach = Math.hypot(Math.abs(x) - 2, y + 13);
    const turn = Math.atan2(-(y + 13), Math.abs(x) - 2);
    const wing = reach < 14 && turn > -0.5 && turn < 0.75; // each arm swept up and down
    return head || body || wing ? pick(dent, 0.7 + (y + 12) / 30) : null;
  });
};

const toadstools =
  (cap: C[]): Paint =>
  (b) => {
    for (const [x, y, r] of [
      [-5, 0, 8],
      [8, 0, 5],
    ]) {
      part(b, (l) =>
        l.fill(x - r * 0.3, -r * 1.3, x + r * 0.3, y, (p) =>
          pick(ramp("c8b49a eadcc4 fffaf0"), 0.6 + (p - x) / 6),
        ),
      );
      part(b, (l) => {
        l.fill(x - r, -r * 2.2, x + r, -r * 1.1, (p, v) => {
          const d = Math.hypot((p - x) / r, (v + r * 1.1) / (r * 1.1));
          return d < 1 ? pick(cap, 0.75 - d * 0.35 + (p - x) / r / 5) : null;
        });
        for (const [p, v] of [
          [-0.5, -1.5],
          [0.1, -1.85],
          [0.5, -1.45],
        ])
          l.dot(x + p * r, v * r, hex("fffaf0"), 2);
      });
    }
    capped(b, -13, 13, 0, 1);
  };

const bush =
  (snow: number): Paint =>
  (b) => {
    part(b, (l) => {
      for (const [x, y, r] of [
        [-7, -5, 5.6],
        [7, -4.6, 5],
        [0, -7, 7],
      ])
        l.ball([x, y], [r, r * 0.95], GREENS, FROM, { fuzz: 0.16 });
      for (const [x, y] of [
        [-8, -4],
        [-2, -5],
        [4, -3],
        [8, -5],
        [1, -9],
      ])
        l.dot(x, y, hex("e0483e"), 1.6);
      if (snow)
        l.fill(-13, -15, 13, -2, (x, y) => {
          const top = Math.min(
            ...[
              [-7, -5, 5.6],
              [7, -4.6, 5],
              [0, -7, 7],
            ].map(([a, c, r]) => (Math.abs(x - a) < r ? c - Math.sqrt(r * r - (x - a) ** 2) : 9)),
          );
          return y >= top && y < top + snow + Math.sin(x * 1.4) * 1.2
            ? pick(SNOWR, 0.9 - (y - top) / 14)
            : null;
        });
    });
    shade(b, 0, 0, 13);
  };

const log =
  (half: number, r: number): Paint =>
  (b) => {
    part(b, (l) => {
      l.fill(-half, -2 * r, half, 0, (x, y) =>
        (x * 3 + Math.round(y) * 5) % 11 < 1.2 ? PLANKS[0] : pick(PLANKS, 0.66 - (y + 2 * r) / (r * 5)),
      );
      l.ball([-half, -r], [r * 0.7, r], ramp("b98a58 dcb27c f0d4a4"), FROM);
      l.ball([-half, -r], [r * 0.35, r * 0.5], ramp("8f6240 b98a58"));
      capped(l, -half + 3, half - 1, -2 * r + 1, 2.4);
    });
    shade(b, 0, 0, half + 2);
  };

const stump: Paint = (b) => {
  part(b, (l) => {
    l.fill(-7, -9, 7, 0, (x, y) =>
      Math.abs(x) < 6 + (y + 9) * 0.14
        ? (Math.round(x) + 20) % 4
          ? pick(PLANKS, 0.5 + x / 20)
          : PLANKS[0]
        : null,
    );
    l.ball([0, -9], [6.6, 2.6], ramp("b98a58 dcb27c f0d4a4"));
    l.ball([-1.6, -10], [4.6, 1.9], SNOWR);
  });
};

export const WOODS: [string, Paint][] = [
  ...FOX.flatMap((coat, k): [string, Paint][] => [
    [`fox-${k}`, fox(coat, 0)],
    [`fox-${k}~1`, fox(coat, 1)],
    [`fox-${k}~2`, fox(coat, 0, true)],
  ]),
  ...looks("hare", HARE.map(hare)),
  ["leveret", leveret],
  ...PETS,
  ...looks("owl", [owl(ramp("5a3a24 7a5234 a87850 cfa070")), owl(ramp("9fb2d2 c3cede e6edf4 ffffff"))]),
  ...melted("snowman", REDS[2], HAT),
  ...melted("snowman-1", GREENS[2], HAT),
  ...melted("snowman-2", BLUES[1], HAT),
  ...moved("campfire-0", campfire),
  ["signpost-0", signpost],
  ...looks("sled", [sled(REDS), sled(GREENS), sled(GOLD)]),
  ["woodpile-0", woodpile],
  ...looks("feeder", [feeder(REDS, BLUES), feeder(GREENS, RED)]),
  ["angel-0", angel],
  ...looks("toadstools", [toadstools(REDS), toadstools(ramp("8a4a1c c8782e f0a850 fbd08a"))]),
  ["bush-bare", bush(0)],
  ["bush-dusted", bush(3)],
  ["bush-snowy", bush(6)],
  ["log", log(20, 6)],
  ["log-short", log(11, 5)],
  ["stump", stump],
];
