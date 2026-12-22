import { GOLD, INK, type Layer, SNOWR, hex, part, pick, ramp } from "./brush";
import { cake, canes, puddings, rack, stollen, train, yulelog } from "./cakes";
import { BULBS, holly, needles, starry } from "./holly";
import { DOUGH, SUGAR } from "./ginger";
import { FLAME, FROM, GREENS, PLANKS, type Paint, REDS, TIN, boards, looks, moved } from "./tones";

// What stands about in the Christmas bakery, its foot at (0, 0).

const BRICK = ramp("4a2420 6e3830 8f4c3e b06a54");
const CREAM = ramp("b8a48c dcc8ac f4e6d0 fffaf0");

/** A brick oven, gingerbread stars on the fire's edge, a garland of fir and lights over its arch, its flames as `flicker` has them. */
const oven =
  (flicker: number): Paint =>
  (b) => {
    part(b, (l) => {
      l.fill(9, -48, 16, -26, (x, y) =>
        Math.floor(y) % 4 === 0 ? BRICK[0] : pick(BRICK, 0.6 + (x - 12) / 14),
      );
      l.box(8, -49, 17, -47, TIN[2]);
    });
    part(b, (l) => {
      l.fill(-22, -36, 22, 0, (x, y) => {
        if (y < -16 && Math.hypot(x / 22, (y + 16) / 20) > 1) return null;
        const joint =
          Math.floor(y) % 5 === 0 || (Math.round(x) + (Math.floor(y / 5) % 2) * 5 + 50) % 10 === 0;
        return joint ? BRICK[0] : pick(BRICK, 0.62 + x / 70 - (y + 20) / 90);
      });
      l.fill(-12, -26, 12, -8, (x, y) => (y < -14 && Math.hypot(x / 12, (y + 14) / 12) > 1 ? null : INK[1]));
      for (const [x, tall] of [
        [-7, 9],
        [-2, 13],
        [3, 10],
        [8, 8],
      ])
        l.fill(x - 3, -9 - tall, x + 3, -9, (p, y) => {
          const t = (-9 - y) / (tall + Math.sin(flicker * 2 + x) * 2);
          return t > 1 || Math.abs(p - x - Math.sin(flicker * 2 + t * 3) * t * 2) > 3 * (1 - t)
            ? null
            : pick(FLAME, 0.15 + (1 - t) * 0.9);
        });
      l.box(-14, -8, 14, -6, TIN[3]);
    });
    for (const x of [-7, 5]) part(b, (l) => starry(l, [x, -11], 5, DOUGH));
    part(b, (l) => {
      for (let a = 0; a <= Math.PI; a += 0.05)
        needles(l, [Math.cos(a) * 17, -17 - Math.sin(a) * 15 + Math.sin(a * 9)]);
    });
    for (let k = 0; k < 7; k++) {
      const a = 0.25 + (k * (Math.PI - 0.5)) / 6;
      b.dot(Math.cos(a) * 17 - 0.5, -17.5 - Math.sin(a) * 15, BULBS[(k + flicker) % 3], 1.6);
    }
    holly(b, [0, -33]);
  };

/** The long work table under a red cloth: rolled dough with stars and a tree cut out of it, and the cookies beside it. */
const table: Paint = (b) => {
  part(b, (l) => {
    for (const x of [-17, 14]) l.fill(x, -14, x + 3, 0, (p) => pick(PLANKS, 0.4 + (p - x) / 6));
    boards(l, [-21, -19, 21, -13], PLANKS, 6);
  });
  part(b, (l) =>
    l.fill(-19, -20, 19, -10, (x, y) => {
      const hem = -13 + Math.abs(((x + 60) % 8) - 4);
      return y > hem ? null : y > hem - 2 ? SNOWR[4] : pick(REDS, 0.6 + x / 60);
    }),
  );
  part(b, (l) => {
    l.fill(-16, -25, 6, -19, (x) => pick(ramp("a88050 d0a970 ecd09c fbeccb"), 0.85 + x / 60));
    starry(l, [-11, -22], 2.6, [REDS[1]]);
    starry(l, [1, -22], 2.6, [REDS[1]]);
    for (let k = 0; k < 4; k++) l.box(-5 - k / 2, -24 + k, -5 + k / 2, -24 + k, REDS[1]);
  });
  part(b, (l) => starry(l, [12, -25], 6, DOUGH));
  b.dot(11.5, -25.5, SUGAR, 1.6);
};

/** Icing sugar in sacks, tied with a red bow, a snowflake on each. */
const flour =
  (two: boolean): Paint =>
  (b) => {
    const sack = (x: number, h: number) => {
      part(b, (l) => {
        l.fill(x - 8, -h, x + 8, 0, (p, y) => {
          const half = y < -h * 0.72 ? 4 + Math.abs(y + h * 0.78) : 7.4 - Math.abs((y + h / 2) / h) * 2;
          return Math.abs(p - x) > half ? null : pick(CREAM, 0.6 + (p - x) / 26 - (y + h) / h / 5);
        });
        for (const a of [0, 1.05, 2.1])
          l.line(
            [x + Math.cos(a) * 3.4, -h * 0.36 + Math.sin(a) * 3.4],
            [x - Math.cos(a) * 3.4, -h * 0.36 - Math.sin(a) * 3.4],
            1,
            hex("5f8fd0"),
          );
      });
      part(b, (l) => {
        for (const s of [-1, 1]) l.ball([x + s * 3, -h * 0.76], [2.8, 1.9], REDS, FROM);
      });
    };
    if (two) sack(8, 17);
    sack(two ? -6 : 0, 21);
    b.fill(-15, -2, 13, 2, (x, y) => (Math.hypot((x + 1) / 13, y / 2) < 1 && y > -1 ? SNOWR[3] : null));
  };

/** Shelves of stollen and gingerbread hearts, holly and lights along the top. */
const shelf: Paint = (b) => {
  part(b, (l) => {
    boards(l, [-16, -42, 16, 0], ramp("2e1c12 4a2f1e 5e3d28"), 9);
    for (const x of [-17, 15]) l.fill(x, -44, x + 2, 0, (p) => pick(PLANKS, 0.5 + (p - x) / 5));
    for (const y of [-44, -31, -17, -3]) l.box(-17, y, 17, y + 1, PLANKS[3]);
  });
  for (const x of [-8, 7]) {
    stollen(b, [x, -32]);
    stollen(b, [x, -4]);
  }
  for (const x of [-10, 0, 10]) iced(b, [x, -23], 0.62);
  part(b, (l) => {
    for (let x = -17; x <= 17; x += 0.7) needles(l, [x, -44 + Math.sin(x / 2.4) * 1.4]);
  });
  for (const [k, x] of [-14, -7, 7, 14].entries()) b.dot(x, -44, BULBS[k % 3], 1.6);
  holly(b, [0, -45]);
};

/** A gingerbread heart, iced round its edge. */
function iced(b: Layer, [x, y]: readonly [number, number], z: number) {
  const inside = (p: number, v: number, r: number) => {
    const [u, w] = [(p - x) / (9 * z * r), (y - v) / (9 * z * r)];
    return (u * u + w * w - 1) ** 3 - u * u * w ** 3 * 1.6 < 0;
  };
  part(b, (l) =>
    l.fill(x - 12 * z, y - 12 * z, x + 12 * z, y + 12 * z, (p, v) =>
      !inside(p, v, 1)
        ? null
        : !inside(p, v, 0.82) && inside(p, v, 0.92)
          ? SUGAR
          : pick(DOUGH, 0.55 + (p - x) / 50 - (v - y) / 60),
    ),
  );
}

/** A tree of star cookies, the biggest below, under sugar snow; its lights as `lit` has them. */
const startree =
  (lit: number): Paint =>
  (b) => {
    part(b, (l) => l.fill(-9, -4, 9, 0, (x) => pick(REDS, 0.6 + x / 24)));
    for (let k = 0; k < 7; k++) {
      const [r, y] = [16 - k * 2, -7 - k * 5];
      part(b, (l) =>
        l.fill(-r - 2, y - r * 0.45, r + 2, y + r * 0.45, (x, v) => {
          const a = Math.atan2((v - y) * 2.4, x) + k * 0.6;
          const d = Math.hypot(x, (v - y) * 2.4) / (r * (0.8 + 0.2 * Math.cos(a * 5)));
          return d > 1 ? null : d > 0.62 && d < 0.8 ? SUGAR : pick(DOUGH, 0.72 + x / 60 - (v - y) / 30);
        }),
      );
      for (const s of [-1, 1])
        b.dot(s * r * 0.62 - 0.5, y + r * 0.12, BULBS[(k + lit + (s > 0 ? 1 : 0)) % 3], 1.6);
    }
    part(b, (l) => starry(l, [0, -45], 5.4, GOLD));
  };

/** The baker's sign: a big gingerbread heart that swings from a post striped like a candy cane. */
const heartsign =
  (side: number): Paint =>
  (b) => {
    part(b, (l) => {
      l.fill(-15, -46, -11, 0, (x, y) => ((y + x + 100) % 8 < 4 ? REDS[2] : SNOWR[4]));
      l.fill(-15, -46, 13, -43, (x, y) => ((x + y + 100) % 8 < 4 ? REDS[2] : SNOWR[4]));
    });
    const x = 3 - side;
    for (const s of [-1, 1]) b.line([3, -42], [x + s * 5, -33], 1, TIN[3]);
    iced(b, [x, -25], 1.1);
    b.line([x - 4, -25], [x + 4, -25], 1.4, SUGAR);
    for (const s of [-1, 1]) b.dot(x + s * 3 - 0.5, -29, REDS[2], 2);
    b.dot(x - 0.5, -21, GREENS[3], 2);
    holly(b, [-13, -46]);
  };

/** An Advent wreath as wide as a cartwheel, on a stool, its four candles burning. */
const advent =
  (blow: number): Paint =>
  (b) => {
    part(b, (l) => {
      for (const x of [-8, 6]) l.fill(x, -8, x + 2, 0, (p) => pick(PLANKS, 0.5 + (p - x) / 5));
      l.fill(-11, -10, 11, -7, (x) => pick(PLANKS, 0.7 + x / 40));
    });
    const candle = (x: number, y: number) => {
      part(b, (l) => l.fill(x - 1.6, y - 9, x + 1.6, y, (p) => pick(REDS, 0.6 + (p - x) / 5)));
      b.dot(x + blow * 0.7 - 0.5, y - 13, FLAME[2], 1.4);
      b.dot(x - 0.5, y - 11, FLAME[3], 1.6);
    };
    for (const x of [-5, 5]) candle(x, -16);
    part(b, (l) => {
      for (let a = 0; a < Math.PI * 2; a += 0.05) needles(l, [Math.cos(a) * 12, -13 + Math.sin(a) * 4]);
    });
    for (const x of [-10, 9]) candle(x, -13);
    part(b, (l) => {
      for (const s of [-1, 1]) l.ball([s * 2.6, -9], [2.6, 1.8], REDS, FROM);
    });
    for (const x of [-7, 6]) b.dot(x, -10, GOLD[3], 2);
  };

const alive = (kind: string, paint: (frame: number) => Paint): [string, Paint][] =>
  [0, 1, 2].map((k) => [k ? `${kind}~${k}` : kind, paint(k)]);

export const BAKERY: [string, Paint][] = [
  ...alive("oven", oven),
  ["table", table],
  ...looks("flour", [flour(true), flour(false)]),
  ["tray", rack],
  ["cake", cake],
  ["shelf", shelf],
  ...alive("startree", startree),
  ...looks("canes", canes),
  ["trolley", puddings],
  ...moved("heartsign", heartsign),
  ...alive("advent", (k) => advent([0, 1, -1][k])),
  ["yulelog", yulelog],
  ["cookietrain", train],
];
