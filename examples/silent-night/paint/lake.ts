import { WATER, chick, hole, penguin, seal } from "./animals";
import { type C, GOLD, type Layer, OUT, SNOWR, hex, part, pick, ramp } from "./brush";
import { BLUES, FROM, GREENS, ICY, PLANKS, type Paint, REDS, TIN, capped, moved, looks } from "./tones";

// What stands about on the lake, its foot at (0, 0).

const reeds: Paint = (b) => {
  part(b, (l) => {
    for (const [x, h, lean] of [
      [-8, 17, -2],
      [-4, 23, -1],
      [0, 19, 1],
      [4, 25, 2],
      [8, 18, 3],
    ]) {
      l.line([x, 0], [x + lean, -h], 1, hex("8a7a4a"));
      l.line([x + lean, -h], [x + lean, -h + 6], 2.8, PLANKS[1]);
      l.dot(x + lean, -h, PLANKS[3]);
    }
    for (const [x, t] of [
      [-6, -13],
      [2, -14],
      [7, -11],
    ])
      l.line([x, 0], [x + 4, t], 1.4, hex("6f7f4a"));
  });
  part(b, (l) => capped(l, -11, 11, 0, 3));
};

/** A hull from bow to stern, `oar` or two paddles in it. */
const hull =
  (paint: C[], half: number, high: number, oar: boolean): Paint =>
  (b) => {
    if (oar) part(b, (l) => l.line([2, -high], [12, -high - 9], 2, PLANKS[3]));
    part(b, (l) => {
      l.fill(-half - 4, -high - 4, half + 4, 0, (x, y) => {
        const u = Math.abs(x) / half;
        const top = -high - u ** 4 * 4;
        if (y < top || u > 1.06 - ((y + high) / high) * 0.24) return null;
        if (y < top + 2) return PLANKS[4];
        return Math.abs(y + high * 0.45) < 0.6
          ? SNOWR[2]
          : pick(paint, 0.72 + x / half / 5 - (y + high) / high / 3);
      });
      capped(l, -half + 5, -half * 0.3, -high + 1, 2);
    });
    part(
      b,
      (l) => l.fill(-half, -1.4, half, 1, (x, y) => (y > -1 + Math.sin(x * 1.3) * 0.7 ? SNOWR[3] : null)),
      null,
    );
  };

const igloo: Paint = (b) => {
  part(b, (l) =>
    l.fill(-22, -25, 22, 0, (x, y) => {
      if (Math.hypot(x / 21, y / 24) > 1) return null;
      const row = Math.floor((y + 30) / 5.5);
      if ((y + 30) % 5.5 < 0.9 || (x + 50 + row * 4 + (y * x) / 90) % 9 < 0.9) return ICY[1];
      return pick(SNOWR, 0.9 + x / 80 - Math.hypot(x / 21, y / 24) / 5);
    }),
  );
  part(b, (l) => {
    l.fill(1, -14, 19, 0, (x, y) =>
      Math.hypot((x - 10) / 9, y / 13) < 1 ? pick(SNOWR, 0.95 - Math.abs(x - 10) / 24) : null,
    );
    l.fill(4, -10, 16, 0, (x, y) =>
      Math.hypot((x - 10) / 5.6, y / 9.6) < 1
        ? pick(ramp("3a2418 8a4a1c f59e42 fdc35a"), 0.9 + y / 14)
        : null,
    );
  });
};

const stool =
  (seat: C[]): Paint =>
  (b) => {
    part(b, (l) => {
      l.line([-7, -9], [13, -24], 1.4, PLANKS[3]);
      l.line([13, -24], [15, -6], 1, SNOWR[1]);
      for (const [a, c] of [
        [-14, -5],
        [-5, -14],
      ])
        l.line([a, 0], [c, -8], 2, PLANKS[2]);
    });
    part(b, (l) => l.fill(-16, -11, -3, -8, (x) => pick(seat, 0.6 + x / 40)));
    part(b, (l) => {
      l.fill(3, -8, 11, 0, (x, y) =>
        Math.abs(x - 7) < 4.6 - (y + 8) * 0.14 ? pick(TIN, 0.7 + (x - 7) / 12) : null,
      );
      l.ball([7, -8], [4.4, 1.6], WATER);
      l.line([5, -9], [9, -11], 2, hex("f08a5a"));
    });
  };

/** A shard from its foot at x up to `h`, leaning. */
const shard = (l: Layer, x: number, h: number, w: number, lean: number) =>
  l.fill(x - w - 4, -h, x + w + 4, 0, (p, y) => {
    const t = -y / h;
    const u = (p - x - lean * t) / (w * Math.min(1, (1 - t) * 2.6));
    return Math.abs(u) > 1
      ? null
      : u < -0.3
        ? pick(ICY, 0.9)
        : u < 0.25
          ? pick(ICY, 0.62 + t / 5)
          : pick(ICY, 0.24 + t / 6);
  });

const crystals: Paint = (b) => {
  for (const [x, h, w, lean] of [
    [-8, 13, 3.4, -3],
    [8, 16, 3.6, 3],
    [0, 26, 4.6, 1],
    [-4, 9, 3, -1],
    [5, 8, 3, 2],
  ])
    part(b, (l) => shard(l, x, h, w, lean));
  capped(b, -12, 12, 0, 2);
};

const iceblocks: Paint = (b) => {
  for (const [x, y] of [
    [-8, 0],
    [7, 0],
    [-1, -11],
  ])
    part(b, (l) => {
      l.fill(x - 7, y - 11, x + 6, y, (p, v) => (v < y - 7.6 ? ICY[4] : pick(ICY, 0.55 - (p - x) / 26)));
      l.line([x - 4, y - 5], [x - 1, y - 2], 1, ICY[4]);
    });
};

const warning: Paint = (b) => {
  part(b, (l) => l.fill(-1.5, -10, 1.4, 0, (x) => pick(PLANKS, 0.5 + x / 5)));
  part(b, (l) => {
    l.fill(-12, -28, 12, -9, (x, y) => (Math.abs(x) < 1 + (y + 28) * 0.62 ? hex("c8423b") : null));
    l.fill(-9, -23, 9, -11.6, (x, y) => (Math.abs(x) < 0.4 + (y + 23) * 0.6 ? hex("fffaf0") : null));
    l.box(-1, -20, 0, -15, OUT);
    l.box(-1, -13, 0, -13, OUT);
  });
  capped(b, -6, 6, 0, 2);
};

const skates =
  (boot: C[]): Paint =>
  (b) => {
    for (const x of [-7, 6])
      part(b, (l) => {
        l.fill(x - 4, -15, x + 1, -5, (p, y) => pick(boot, 0.65 + (p - x) / 14 - (y + 15) / 40));
        l.ball([x + 2.6, -6], [4.2, 2.8], boot, FROM);
        for (const y of [-13, -11, -9]) l.box(x - 1, y, x + 1, y, SNOWR[1]);
        l.box(x - 4, -15, x + 1, -15, SNOWR[4]);
        l.box(x - 4, -2, x + 7, -1, TIN[3]);
        for (const p of [-2, 4]) l.box(x + p, -3, x + p, -2, TIN[2]);
      });
  };

const GREY = ramp("5f6f8c 8696b4 aebcd4 d5e1ee");

const TAN = ramp("5a4230 8a6a4a b08c64 d4b48c");

const waves = (key: string, coat: C[]): [string, Paint][] => [
  [key, seal(coat, 0)],
  ...[1, 2, 3].map((under): [string, Paint] => [`${key}~${under}`, seal(coat, under)]),
];

export const LAKE: [string, Paint][] = [
  ["reeds", reeds],
  ["hole", hole],
  ["boat", hull(REDS, 23, 9, true)],
  ["boat-1", hull(BLUES, 23, 9, true)],
  ["boat-2", hull(GREENS, 23, 9, true)],
  ...looks("canoe", [hull(GREENS, 22, 6, false), hull(BLUES, 22, 6, false), hull(PLANKS, 22, 6, false)]),
  ["igloo-0", igloo],
  ...[REDS[2], GREENS[2], GOLD[2]].flatMap((scarf, k) =>
    moved(`penguin-${k}`, (side) => penguin(scarf, side)),
  ),
  ["chick", chick],
  ...waves("seal-0", GREY),
  ...waves("seal-1", TAN),
  ...looks("stool", [stool(REDS), stool(GREENS)]),
  ["crystals-0", crystals],
  ["iceblocks-0", iceblocks],
  ["warning-0", warning],
  ...looks("skates", [skates(ramp("a9bcd6 d5e1ee eef4f8 ffffff")), skates(PLANKS)]),
];
