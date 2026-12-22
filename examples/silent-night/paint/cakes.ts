import { type At, GOLD, INK, type Layer, SNOWR, hex, part, pick, ramp } from "./brush";
import { DOUGH, SUGAR } from "./ginger";
import { holly, starry } from "./holly";
import { BLUES, BRASS, FROM, GREENS, PLANKS, type Paint, REDS, TIN } from "./tones";

// The Christmas bakery's sweet things.

const FRUIT = ramp("2e1810 4a281a 6e3f28 8f5a3a");
const SNOWY = (x: number, half: number) => pick(SNOWR, 0.85 + x / half / 6);

/** A tray of gingerbread men. */
export const rack: Paint = (b) => {
  part(b, (l) => {
    l.fill(-15, -5, 15, -2, (x) => pick(TIN, 0.6 + x / 40));
    l.box(-17, -6, 17, -5, TIN[3]);
  });
  for (const [k, x] of [-10, 0, 10].entries())
    part(b, (l) => {
      l.ball([x, -15], [2.8, 2.6], DOUGH, FROM);
      l.line([x, -12], [x, -8], 3.4, DOUGH[3]);
      l.line([x - 4, -12], [x + 4, -12], 2, DOUGH[2]);
      l.dot(x - 0.5, -11, [REDS[2], GREENS[3], BLUES[2]][k], 1.4);
      for (const s of [-1, 1]) l.dot(x + s * 1.3 - 0.5, -15.5, SUGAR);
    });
};

/** A stollen, thick with sugar, its end cut: raisins and marzipan. */
export const stollen = (b: Layer, [x, y]: At) => {
  part(b, (l) => {
    l.ball([x, y - 4], [7, 4.2], DOUGH, FROM);
    l.fill(x - 7, y - 9, x + 4, y - 3, (p, v) =>
      Math.hypot((p - x) / 6.4, (v - y + 4) / 4) < 1 && v < y - 4 + Math.sin(p * 1.4) ? SNOWR[4] : null,
    );
    l.ball([x + 4.6, y - 3.6], [2.2, 3.2], ramp("d9a262 f4dcae"), FROM);
    l.dot(x + 4, y - 5, REDS[1]);
    l.dot(x + 5, y - 3, GREENS[2]);
  });
};

/** A fruit cake on a stand, snowed in with icing, a fir and a snowman of sugar on top, a red ribbon round it. */
export const cake: Paint = (b) => {
  part(b, (l) => {
    l.fill(-2, -7, 2, 0, (x) => pick(TIN, 0.6 + x / 6));
    l.box(-5, -1, 5, 0, TIN[2]);
    l.box(-17, -8, 17, -7, TIN[4]);
  });
  part(b, (l) =>
    l.fill(-14, -24, 14, -9, (x, y) => {
      if (y < -17 + Math.sin(x * 0.9) * 2.4) return SNOWY(x, 14);
      return y > -13 && y < -10 ? pick(REDS, 0.65 + x / 50) : pick(FRUIT, 0.6 + x / 50);
    }),
  );
  part(b, (l) => {
    for (const s of [-1, 1]) l.ball([s * 3, -11.5], [3, 2], REDS, FROM);
  });
  part(b, (l) =>
    l.fill(-11, -41, -1, -24, (x, y) => {
      const tier = ((y + 41) % 6) / 6;
      const half = ((y + 41) / 17) * 4 + tier * 2;
      return Math.abs(x + 6) > half ? null : tier < 0.25 ? SNOWR[4] : pick(GREENS, 0.6 + (x + 6) / 14);
    }),
  );
  b.dot(-6.5, -42, GOLD[3], 2);
  part(b, (l) => {
    l.ball([6, -27.5], [4, 3.6], SNOWR, FROM);
    l.ball([6, -33], [2.8, 2.7], SNOWR, FROM);
    l.box(4, -37, 8, -36, INK[1]);
    l.box(5, -40, 7, -37, INK[1]);
    l.box(3, -31, 9, -30, REDS[2]);
  });
  for (const x of [5, 7]) b.dot(x, -34, INK[0]);
  holly(b, [12, -24]);
};

/** A candy cane from its foot (x, 0), `h` px tall, its crook to the side `s`. */
const cane = (l: Layer, x: number, h: number, s: number) => {
  const stripe = (d: number) => (d % 6 < 3 ? REDS[2] : SNOWR[4]);
  for (let d = 0; d < h; d += 0.5) l.line([x, -d], [x, -d], 3.4, stripe(d));
  for (let a = 0; a <= Math.PI * 1.15; a += 0.06)
    l.line(
      [x + s * (4.5 - Math.cos(a) * 4.5), -h - Math.sin(a) * 4.5],
      [x + s * (4.5 - Math.cos(a) * 4.5), -h - Math.sin(a) * 4.5],
      3.4,
      stripe(h + a * 4.5),
    );
};

/** Two great candy canes leaning together with a bow, and a jar full of small ones beside one of baubles. */
export const canes: Paint[] = [
  (b) => {
    part(b, (l) => cane(l, 4, 30, 1));
    part(b, (l) => cane(l, -4, 25, -1));
    part(b, (l) => {
      for (const s of [-1, 1]) {
        l.ball([s * 4, -13], [4, 2.8], GREENS, FROM);
        l.line([0, -12], [s * 5, -5], 2, GREENS[2]);
      }
      l.ball([0, -13], [1.8, 1.8], GOLD, FROM);
    });
  },
  (b) => {
    for (const [x, s] of [
      [-10, -1],
      [-7, 1],
      [-4, 1],
    ])
      part(b, (l) => cane(l, x, 21, s));
    for (const [x, h] of [
      [-7, 17],
      [8, 14],
    ]) {
      part(b, (l) => {
        l.fill(x - 6.4, -h, x + 6.4, 0, (p, y) => {
          if (x < 0) return Math.floor(p + y / 2 + 60) % 5 < 2 ? hex("d9786a") : hex("c4d6ee");
          return y < -h + 3
            ? hex("a8bcd8")
            : [REDS[2], GREENS[3], BRASS[2], BLUES[2]][(Math.floor(p / 3) + Math.floor(y / 3) * 3 + 90) % 4];
        });
        l.box(x - 5, -h - 1, x + 5, -h, TIN[4]);
      });
      b.box(x - 4, -h + 2, x - 4, -3, hex("ffffff"));
      part(b, (l) => {
        for (const s of [-1, 1]) l.ball([x + s * 2.2, -h * 0.55], [2.2, 1.5], REDS, FROM);
      });
    }
  },
];

/** A trolley of Christmas puddings, custard and holly on each. */
export const puddings: Paint = (b) => {
  part(b, (l) => {
    for (const x of [-14, 12]) l.fill(x, -32, x + 2, -4, (p) => pick(BRASS, 0.5 + (p - x) / 4));
    for (const y of [-19, -7]) l.box(-15, y, 15, y + 2, PLANKS[3]);
    for (const x of [-11, 11]) l.ball([x, -2.4], [2.6, 2.6], INK, FROM);
    l.line([14, -32], [19, -34], 2, BRASS[2]);
  });
  for (const [x, y] of [
    [-6, -20],
    [6, -20],
    [-6, -8],
    [6, -8],
  ]) {
    part(b, (l) => {
      l.ball([x, y - 4], [5.4, 4.8], FRUIT, FROM);
      l.fill(x - 5, y - 9, x + 5, y - 3, (p, v) =>
        Math.hypot((p - x) / 5.2, (v - y + 4) / 4.7) < 1 && v < y - 5 + Math.sin(p * 1.5) * 1.2
          ? SNOWR[4]
          : null,
      );
    });
    b.dot(x - 2, y - 10, GREENS[3], 2);
    b.dot(x + 1, y - 10, GREENS[2], 2);
    b.dot(x - 0.5, y - 10.5, REDS[2], 1.8);
  }
};

/** A yule log of chocolate, its cut end a snail of cream, sugar snow and holly on it, a marzipan robin beside the stump of a branch. */
export const yulelog: Paint = (b) => {
  part(b, (l) => l.fill(-20, -2, 20, 0, (x) => pick(TIN, 0.8 + x / 60)));
  part(b, (l) => {
    l.fill(-16, -16, 15, -2, (x, y) => {
      const bark = Math.sin(y * 1.9 + Math.sin(x * 0.4) * 1.6);
      return y < -13 + Math.sin(x * 0.8) * 1.6 ? SNOWR[4] : pick(FRUIT, 0.6 + bark * 0.3 - (y + 9) / 40);
    });
    l.line([-6, -15], [-8, -20], 5, FRUIT[2]);
    l.ball([-8, -21], [3, 1.6], ramp("d9a262 f4dcae"), FROM);
  });
  part(b, (l) =>
    l.fill(9, -17, 21, -1, (x, y) => {
      const [u, v] = [(x - 15) / 5.4, (y + 9) / 7.4];
      const d = Math.hypot(u, v);
      return d > 1
        ? null
        : (d * 3 + Math.atan2(v, u) / (Math.PI * 2) + 1) % 1 < 0.45 || d > 0.9
          ? FRUIT[2]
          : hex("f8e6c8");
    }),
  );
  holly(b, [0, -15]);
  part(b, (l) => {
    l.ball([7, -20], [3.2, 3], ramp("5c4030 8a6448"), FROM);
    l.ball([8, -19], [2.2, 2], REDS, FROM);
  });
  b.dot(8, -22, INK[0]);
  b.dot(10.4, -21, GOLD[2], 1.4);
};

/** A gingerbread train: an engine with a sugar chimney and a wagon full of sweets, on wheels of peppermint. */
export const train: Paint = (b) => {
  const wheel = (x: number) =>
    part(b, (l) =>
      l.fill(x - 4, -8, x + 4, 0, (p, y) => {
        const a = Math.atan2(y + 4, p - x);
        return Math.hypot(p - x, y + 4) > 4 ? null : (a + Math.PI) % 1.05 < 0.52 ? REDS[2] : SNOWR[4];
      }),
    );
  for (const [x, tone] of [
    [-20, REDS[2]],
    [-15, GREENS[3]],
    [-10, GOLD[2]],
    [-17, BLUES[2]],
    [-12, REDS[3]],
  ] as const)
    part(b, (l) => l.ball([x, x === -17 || x === -12 ? -21 : -17], [2.8, 2.8], [tone, SNOWR[4]], FROM));
  part(b, (l) => l.fill(-24, -16, -6, -4, (x, y) => (y < -14 ? SUGAR : pick(DOUGH, 0.6 + (x + 15) / 40))));
  part(b, (l) => {
    l.fill(-2, -26, 9, -4, (x, y) =>
      x > 0 && x < 7 && y > -22 && y < -15 ? hex("fde68a") : pick(DOUGH, 0.6 + (x - 3) / 40),
    );
    l.fill(9, -16, 23, -4, (x, y) =>
      Math.floor(x) === 13 || Math.floor(x) === 19 ? SUGAR : pick(DOUGH, 0.9 - (y + 16) / 20),
    );
    l.fill(16, -23, 20, -16, (x, y) => ((y + 40) % 4 < 2 ? REDS[2] : SNOWR[4]));
  });
  part(b, (l) => l.fill(-4, -29, 11, -25, (x, y) => (y > -27 + Math.sin(x * 1.3) ? null : SNOWR[4])));
  part(b, (l) => l.ball([18, -24], [3.6, 2.2], SNOWR, FROM));
  for (const x of [-20, -10, 3, 12, 20]) wheel(x);
  part(b, (l) => starry(l, [-15, -10], 3.4, GOLD));
};
