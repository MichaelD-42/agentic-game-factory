import { type C, OUT, SNOWR, WOOD, hex, part, pick, ramp, shade } from "./brush";
import { ferris, organ, pyramid } from "./rides";
import { fir } from "./things";
import {
  BLUES,
  FLAME,
  FROM,
  GREENS,
  ICY,
  type Paint,
  PLANKS,
  REDS,
  TIN,
  boards,
  capped,
  looks,
  moved,
  post,
} from "./tones";

// What stands about on the Christmas market, its foot at (0, 0). A key's last digit is its look, `~n` a frame of its move.

type Goods = (l: Parameters<Paint>[0], x: number, k: number) => void;

const BULBS = [hex("ff7a5a"), hex("7fe0a8"), hex("8cc8ff"), hex("f8a0d0")];

/** A wooden hut with a snowy gable, its shutter up on lit shelves of `goods`, a string of bulbs along the eaves. */
const booth =
  (trim: C[], goods: Goods): Paint =>
  (b) => {
    part(b, (l) => {
      boards(l, [-21, -30, 21, 0], PLANKS, 5);
      l.fill(-17, -27, 17, -13, (_, y) => pick(ramp("c8641c f0a040 fdd58a"), 0.9 - (y + 27) / 18));
      l.box(-17, -20, 17, -20, PLANKS[1]);
      l.box(-22, -13, 22, -11, PLANKS[4]);
      l.fill(-18, -10, 18, -3, (x) => (Math.floor((x + 40) / 4) % 2 ? trim[2] : trim[1]));
    });
    for (let k = 0; k < 5; k++) goods(b, -13.6 + k * 6.8, k);
    part(b, (l) => {
      l.fill(-26, -46, 26, -28, (x, y) => {
        const half = (y + 46) * 1.5;
        if (Math.abs(x) > half) return null;
        return Math.abs(x) > half - 3 ? trim[3] : pick(SNOWR, 0.95 - (y + 46) / 40 - x / 120);
      });
    });
    for (let k = 0; k < 9; k++)
      b.line([-22 + k * 5.5, -28], [-22 + k * 5.5, -26.4 + ((k * 7) % 3)], 1.2, ICY[3]); // icicles
    part(b, (l) => {
      for (let k = 0; k <= 22; k++)
        l.ball([-24 + k * 2.2, -28.6 + Math.sin(k * 1.3) * 0.6], [1.9, 1.5], GREENS, FROM, { fuzz: 0.3 });
    });
    for (let k = 0; k < 8; k++) b.ball([-22 + k * 6.2, -28 + (k % 2)], [1.2, 1.2], [BULBS[k % BULBS.length]]);
    part(b, (l) => {
      for (let a = 0; a < Math.PI * 2; a += 0.3)
        l.ball([Math.cos(a) * 4, -36 + Math.sin(a) * 4], [1.7, 1.7], GREENS, FROM, { fuzz: 0.25 }); // a wreath
      l.ball([0, -36], [2.6, 2.6], ramp("f59e42 fde68a"), [0, 0.2]); // lit from behind
      for (const s of [-1, 1]) l.ball([s * 1.7, -32], [1.6, 1.1], REDS, FROM);
    });
    for (const [x, y, r] of [
      [-12, -37, 4],
      [13, -36, 4.6],
      [-1, -44.6, 3.4],
    ])
      b.ball([x, y], [r, r * 0.4], [SNOWR[3], SNOWR[4]], FROM);
    capped(b, -21, 21, 0, 1.6);
    shade(b, 0, 0, 24);
  };

/** Gingerbread hearts on ribbons, over loaves in rows. */
const hearts: Goods = (b, x, k) => {
  const icing = [REDS, GREENS, BLUES][k % 3];
  part(b, (l) => {
    l.fill(x - 2.8, -26.5, x + 2.8, -21, (p, y) => {
      const [u, v] = [Math.abs(p - x) / 2.8, (y + 26.5) / 5.5];
      return v < 0.35
        ? Math.hypot(u - 0.5, v - 0.35) < 0.52
          ? WOOD[3]
          : null
        : u < 1.25 * (1 - v)
          ? WOOD[3]
          : null;
    });
    l.dot(x, -24.6, icing[3], 1.4);
  });
  part(b, (l) => l.ball([x, -14.6], [2.8, 1.9], WOOD, FROM));
};

/** Glass baubles hanging, more of them in trays. */
const baubles: Goods = (b, x, k) => {
  const tone = [REDS, BLUES, ramp("7a4a9c b07cd0 e0b8f0"), GREENS][k % 4];
  b.line([x, -27], [x, -25], 0.8, OUT);
  part(b, (l) => l.ball([x, -23.4], [2.4, 2.4], [...tone, hex("ffffff")], [-0.6, -0.7]));
  part(b, (l) => l.ball([x, -15], [2.2, 2.2], [...[BLUES, REDS][k % 2], hex("ffffff")], [-0.6, -0.7]));
};

/** Woolly hats on pegs, mittens and socks below. */
const woollens: Goods = (b, x, k) => {
  const [top, low] = [
    [REDS, GREENS, BLUES],
    [BLUES, REDS, GREENS],
  ].map((row) => row[k % 3]);
  part(b, (l) => {
    l.fill(x - 2.6, -26, x + 2.6, -21.4, (p, y) =>
      Math.hypot((p - x) / 2.7, (y + 21.4) / 4.6) < 1
        ? y > -23
          ? SNOWR[3]
          : pick(top, 0.7 - (p - x) / 8)
        : null,
    );
    l.dot(x, -26.6, SNOWR[4], 1.6);
  });
  part(b, (l) => {
    l.box(x - 1.6, -18.4, x + 0.8, -13.8, low[2]);
    l.box(x - 1.6, -15, x + 2.4, -13.8, low[3]);
    l.box(x - 1.6, -18.4, x + 0.8, -17.8, SNOWR[4]);
  });
};

/** An iron stove on wheels, its pan of chestnuts over the glow, a flame licking up either side. */
const roaster =
  (side: number): Paint =>
  (b) => {
    part(b, (l) => {
      for (const s of [-1, 1]) l.ball([s * 9, -3], [3.4, 3.4], TIN, FROM);
      l.fill(-12, -17, 12, -4, (x, y) =>
        y > -13 && y < -8 && Math.abs(x) < 7
          ? pick(FLAME, 0.4 + (y + 13) / 9 + Math.sin(x * 2 + side) * 0.2)
          : pick(ramp("1c222e 343e50 56647c"), 0.7 - x / 34),
      );
    });
    part(b, (l) => {
      l.ball([0, -18], [14, 3.4], TIN, FROM);
      for (let k = 0; k < 9; k++)
        l.ball([-9.6 + k * 2.4, -19 - (k % 3) * 0.9], [1.9, 1.5], ramp("4a2416 8a4a28 c88450"), FROM);
    });
    part(b, (l) => {
      l.box(8, -36, 11, -19, TIN[1]);
      l.box(7, -38, 12, -36, TIN[2]);
    });
    for (const s of [-1, 1]) b.ball([s * 5 + side, -9 - s * side * 0.6], [1.4, 2.8], FLAME, [0, 0.6]);
    capped(b, -12, 12, 0, 1.2);
    shade(b, 0, 0, 16);
  };

/** Firs for sale, leaning on their rack in nets. */
const treesale: Paint = (b) => {
  part(b, (l) => {
    for (const x of [-20, 20]) post(l, x, -20);
    l.box(-21, -18, 21, -16, PLANKS[3]);
  });
  for (const [x, h] of [
    [-13, 33],
    [13, 30],
    [0, 37],
  ])
    fir(b, x, -1, h, { snow: 0.12 });
  part(b, (l) => {
    boards(l, [-21, -8, 21, -5], PLANKS, 9);
    l.box(-5, -14, 5, -8, hex("fff3d8"));
    l.box(-3, -12, 3, -11.4, REDS[1]);
    l.box(-3, -10, 1, -9.4, REDS[1]);
  });
  capped(b, -21, 21, 0, 1.6);
  shade(b, 0, 0, 24);
};

/** A pole with strings of bulbs off either way, a star on top; every other bulb lit. */
const bulbpole =
  (side: number): Paint =>
  (b) => {
    part(b, (l) => {
      post(l, 0, -50);
      l.box(-15, -46, 15, -45, PLANKS[3]);
    });
    for (const s of [-1, 1])
      for (let k = 0; k < 6; k++) {
        const t = k / 5;
        const [x, y] = [s * (2 + t * 14), -44 + Math.sin(t * Math.PI) * 8 + t * 1.5];
        const lit = (k + (side > 0 ? 1 : 0)) % 2 === 0;
        part(b, (l) => l.ball([x, y], [1.5, 1.7], lit ? [BULBS[k % 4]] : [hex("5a5f7c")], [0, 0]));
      }
    part(b, (l) =>
      l.fill(-5, -59, 5, -49, (x, y) => {
        const a = Math.atan2(x, -(y + 54));
        return Math.hypot(x, y + 54) < 3.2 + 1.8 * Math.cos(5 * a) ? hex("ffd9c0") : null;
      }),
    );
    capped(b, -5, 5, 0, 2);
    shade(b, 0, 0, 7);
  };

/** A barrel to stand round, a cloth and a candle on it. */
const barreltable =
  (cloth: C[]): Paint =>
  (b) => {
    part(b, (l) => {
      l.fill(-8, -17, 8, 0, (x, y) =>
        Math.abs(x) > 6.6 + Math.sin(((y + 17) / 17) * Math.PI) * 1.4
          ? null
          : y % 7 > -1.4 && y < -2
            ? TIN[1]
            : pick(PLANKS, 0.7 - x / 18),
      );
    });
    part(b, (l) => {
      l.ball([0, -18], [11, 3.2], cloth, FROM);
      l.fill(-10, -18, 10, -12, (x, y) =>
        y < -14 + Math.sin(x * 0.9) * 1.6 ? ((Math.floor(x + 40) >> 1) % 2 ? cloth[1] : cloth[2]) : null,
      );
      l.ball([0, -18.6], [10, 2.4], cloth.slice(1), FROM);
    });
    part(b, (l) => {
      l.box(-1.4, -24, 1, -19, hex("f4ecf4"));
      l.ball([0, -26], [1.3, 2.4], FLAME, [0, 0.6]);
    });
    capped(b, -8, 8, 0, 1.4);
    shade(b, 0, 0, 12);
  };

/** A sheep of the market's crib, on straw. */
const sheep =
  (side: number): Paint =>
  (b) => {
    part(b, (l) =>
      l.fill(-15, -5, 15, 1, (x, y) =>
        Math.hypot(x / 15, (y + 2) / 3.4) < 1 + Math.sin(x * 2.3) * 0.12
          ? pick(ramp("8a6a34 b8924c d8b878"), 0.6 + Math.sin(x * 1.7 + y * 2) * 0.3)
          : null,
      ),
    );
    part(b, (l) => {
      for (const x of [-6, -2, 4, 7]) l.box(x - 0.8, -7, x + 0.6, -2, hex("4a4354"));
    });
    part(b, (l) => l.ball([1, -11], [9.4, 6.6], ramp("b0b8cc d8dee8 f4f4f4 ffffff"), FROM, { fuzz: 0.22 }));
    part(b, (l) => {
      l.ball([-8, -14 + side * 1.2], [4, 4.4], ramp("4a4354 6c6478 8c8498"), FROM);
      l.ball([-7, -18 + side * 1.2], [3.6, 2.2], ramp("d8dee8 f4f4f4 ffffff"), FROM, { fuzz: 0.2 });
    });
    b.dot(-9.6, -14.6 + side * 1.2, hex("ffffff"), 1.4);
    b.dot(-9.9, -14.4 + side * 1.2, OUT);
    shade(b, 0, 0, 16);
  };

export const MARKET: [string, Paint][] = [
  ...looks("booth", [booth(REDS, hearts), booth(BLUES, baubles), booth(GREENS, woollens)]),
  ["roaster", roaster(0)],
  ["roaster~1", roaster(1)],
  ["roaster~2", roaster(-1)],
  ["treesale", treesale],
  ...moved("bulbpole", bulbpole),
  ...looks("barreltable", [barreltable(REDS), barreltable(GREENS)]),
  ...moved("sheep", sheep),
  ...moved("pyramid", pyramid),
  ...moved("ferris", ferris),
  ...moved("organ", organ),
];
