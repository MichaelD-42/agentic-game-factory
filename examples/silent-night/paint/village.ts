import { type C, GOLD, SNOWR, WOOD, hex, part, pick, ramp } from "./brush";
import { snowman } from "./snowmen";
import { fir } from "./things";
import { BLUES, FROM, GREENS, PLANKS, type Paint, REDS, TIN, boards, capped, looks, moved } from "./tones";
import { barrels, bench, cart, fence, mailbox, snowfort } from "./yard";

// What stands about in the village, its foot at (0, 0).

// the village
/** A lantern hangs `side` px aside on its hook. */
const lamp =
  (side: number): Paint =>
  (b) => {
    part(b, (l) => {
      l.fill(-4, -36, -2, 0, (x) => pick(TIN, 0.2 + (x + 4) / 8));
      l.box(-6, -2, 0, 0, TIN[1]);
      l.line([-3, -36], [7, -36], 1.8, TIN[1]);
      l.line([-3, -30], [2, -35], 1.2, TIN[1]);
    });
    part(b, (l) => {
      const x = 7 + side;
      l.line([7, -36], [x, -33], 1, TIN[1]);
      l.box(x - 4, -33, x + 3, -32, TIN[1]);
      l.fill(x - 3, -31, x + 2, -24, (p, y) =>
        pick(ramp("f59e42 fdc35a fde68a fffbe0"), 1 - Math.hypot(p - x + 0.5, y + 27.5) / 7),
      );
      l.box(x - 4, -24, x + 3, -23, TIN[1]);
    });
    capped(b, -4, 6, -37, 1);
  };

const well: Paint = (b) => {
  part(b, (l) => {
    for (const x of [-11, 10]) l.box(x, -28, x + 1, -10, PLANKS[2]);
    l.box(-10, -23, 10, -22, PLANKS[1]);
    l.line([0, -22], [0, -17], 1, hex("d9c4a8"));
    l.fill(-3, -17, 2, -12, (x) => pick(PLANKS, 0.6 + x / 9));
  });
  part(b, (l) => {
    l.ball([0, -11], [13, 3.4], ramp("0d1119 1c2434"));
    l.fill(-13, -11, 13, 0, (x, y) => {
      const row = Math.floor((y + 12) / 3);
      const seam = (y + 12) % 3 < 0.8 || (x + 40 + row * 3) % 7 < 0.9;
      return Math.hypot(x / 13, Math.max(0, y + 3) / 5) > 1 || (y < -8 && Math.abs(x) < 9 && y < -8.6)
        ? null
        : seam
          ? TIN[0]
          : pick(TIN, 0.6 + x / 40);
    });
    capped(l, -13, -7, -11, 1);
    capped(l, 7, 13, -11, 1);
  });
  part(b, (l) =>
    l.fill(-17, -39, 17, -27, (x, y) =>
      Math.abs(x) < 3 + (y + 39) * 1.3 && y < -27.6 + Math.sin(x * 1.5)
        ? pick(SNOWR, 0.9 + x / 60 - (y + 39) / 26)
        : null,
    ),
  );
};

const gingerbread: Paint = (b) => {
  const dough = ramp("7a4320 a8622e cf8a48 ecb676");
  const icing = hex("fffaf0");
  const sweets = ["e0483e", "5fb870", "fde68a", "f472b6"].map(hex);
  part(b, (l) => l.fill(5, -31, 9, -20, (x) => pick(dough, 0.5 + (x - 7) / 9)));
  part(b, (l) => {
    l.fill(-11, -14, 11, 0, (x) => pick(dough, 0.62 + x / 40));
    l.fill(-3, -9, 2, 0, (x) => pick(ramp("5a2f16 7a4320"), 0.5 + x / 9));
    l.line([-4, 0], [-4, -9], 1, icing);
    l.line([3, 0], [3, -9], 1, icing);
    l.line([-4, -9.4], [3, -9.4], 1, icing);
    for (const x of [-9, 6]) {
      l.box(x, -10, x + 3, -6, hex("fde68a"));
      l.box(x, -11, x + 3, -11, icing);
    }
    for (let k = 0; k < 6; k++) l.dot(-10 + k * 4, -2, sweets[k % 4], 2);
  });
  part(b, (l) => {
    l.fill(-16, -30, 16, -12, (x, y) => {
      const half = 2 + (y + 30) * 0.86;
      return Math.abs(x) > half || y > -13 + Math.sin(x * 1.5)
        ? null
        : Math.abs(x) > half - 2.6 || y > -15
          ? icing
          : pick(dough, 0.6 + x / 40);
    });
    for (const [x, y, k] of [
      [-3, -23, 0],
      [3, -21, 1],
      [-6, -18, 2],
      [0, -18, 3],
      [7, -17, 0],
    ])
      l.ball([x, y], [1.7, 1.7], [sweets[k]], FROM);
  });
};

const stall =
  (stripe: C[], goods: C[][]): Paint =>
  (b) => {
    part(b, (l) => {
      for (const x of [-19, 18]) l.box(x, -28, x + 1, 0, PLANKS[2]);
      l.box(-18, -26, 18, -13, hex("3a2a24"));
    });
    part(b, (l) => {
      for (let k = 0; k < 9; k++)
        l.ball([-15 + k * 3.8, -14 - (k % 2)], [2.5, 2.5], goods[Math.floor(k / 3) % goods.length], FROM);
    });
    part(b, (l) => {
      boards(l, [-20, -12, 20, 0]);
      l.box(-20, -13, 20, -12, PLANKS[4]);
    });
    part(b, (l) => {
      l.fill(-22, -35, 22, -22, (x, y) => {
        const k = Math.floor((x + 44) / 5.5);
        if (y > -24 - (Math.abs(((x + 44) % 5.5) - 2.75) > 2 ? 1.6 : 0) || Math.abs(x) > 17 + (y + 35) * 0.5)
          return null;
        return k % 2 ? pick(SNOWR, 0.8 - (y + 35) / 30) : pick(stripe, 0.8 - (y + 35) / 24);
      });
      capped(l, -17, 17, -34, 3);
    });
  };

const xmasTree: Paint = (b) => {
  part(b, (l) =>
    l.fill(-6, -6, 6, 0, (x, y) => (Math.abs(x) < 6 - (y + 6) * 0.2 ? pick(REDS, 0.6 + x / 16) : null)),
  );
  fir(b, 0, -4, 42, { snow: 0.16, lights: true });
};

const APPLES = [REDS, GOLD, GREENS];

export const VILLAGE: [string, Paint][] = [
  ...moved("lamp", lamp),
  ["fence", fence],
  ["well", well],
  ["gingerbread", gingerbread],
  ...looks("stall", [
    stall(REDS, APPLES),
    stall(GREENS, [GOLD, WOOD, REDS]),
    stall(GOLD, [GREENS, REDS, WOOD]),
  ]),
  ["xmas-tree-0", xmasTree],
  ["bench-0", bench],
  ...looks("mailbox", [mailbox(REDS), mailbox(BLUES)]),
  ...looks("cart", [cart(GREENS), cart(ramp("6b4630 a87850 d9a066 f0c878"))]),
  ...looks("snowfort", [snowfort(REDS), snowfort(GREENS)]),
  ["barrels-0", barrels],
  ...looks("snowchild", [
    snowman(21, GOLD[2], GREENS, "on", true),
    snowman(21, GREENS[2], REDS, "on", true),
    snowman(21, REDS[2], ramp("b04a7a f472b6 fbb6d6"), "on", true),
  ]),
];
