import { type C, RED, hex, part, pick } from "./brush";
import { armour, pillar, ruin, statue, swan } from "./stone";
import { BLUES, BRASS, FLAME, GREENS, ICY, PLANKS, type Paint, REDS, TIN, looks, moved } from "./tones";

// What stands about in the ice castle, its foot at (0, 0).

const banner =
  (cloth: C[], side: number): Paint =>
  (b) => {
    part(b, (l) => {
      l.fill(-1, -40, 0, 0, () => TIN[2]);
      l.ball([-0.5, -1], [6, 1.8], TIN);
      l.box(-11, -39, 10, -38, BRASS[2]);
      for (const x of [-12, 11]) l.ball([x, -38.4], [1.7, 1.7], BRASS);
    });
    part(b, (l) =>
      l.fill(-13, -37, 13, -9, (x, y) => {
        const p = x - Math.sin((y + 37) / 5) * side * ((y + 37) / 24);
        if (Math.abs(p) > 9 || y > -10 - Math.max(0, 5 - Math.abs(p) * 0.7)) return null;
        const crown =
          y > -28 && y < -21 && Math.abs(p) < 5 && (y > -24 || Math.abs(((p + 7) % 4) - 2) < (y + 28) * 0.4);
        return crown
          ? BRASS[2]
          : Math.abs(p) > 7.6
            ? BRASS[1]
            : pick(cloth, 0.62 + Math.sin(p / 2 + y / 9) / 5);
      }),
    );
  };

const brazier =
  (side: number): Paint =>
  (b) => {
    part(b, (l) => {
      for (const s of [-1, 1]) l.line([s * 3, -10], [s * 7, 0], 1.8, TIN[1]);
      l.line([0, -10], [0, -2], 1.8, TIN[0]);
      l.fill(-9, -16, 9, -9, (x, y) => (Math.abs(x) < 9 - (y + 16) * 0.7 ? pick(TIN, 0.4 + x / 26) : null));
    });
    part(
      b,
      (l) =>
        l.fill(-8, -31, 8, -15, (x, y) => {
          const t = (-15 - y) / 16;
          const sway = Math.sin(y / 2.2) * side * 1.4 * t + side * t * 1.4;
          return Math.abs(x - sway) < 6.4 * (1 - t) ** 0.8 * (0.85 + 0.25 * Math.sin((x + 9) * 1.5 + side))
            ? pick(FLAME, 1.05 - t * 0.75 - Math.abs(x - sway) / 9)
            : null;
        }),
      hex("b8401c"),
    );
  };

const throne =
  (seat: C[]): Paint =>
  (b) => {
    part(b, (l) => {
      l.fill(-13, -32, 12, -4, (x) => pick(ICY, 0.6 - x / 40));
      for (const x of [-12, -4, 4, 12])
        l.fill(x - 3, -40, x + 2, -32, (p, y) =>
          Math.abs(p - x + 0.5) < (y + 40) * 0.36 ? pick(ICY, 0.85 - (p - x) / 12) : null,
        );
      l.fill(-9, -29, 8, -10, (x, y) =>
        (Math.round(x) + 20) % 5 === 0 && Math.round(y) % 5 === 0 ? BRASS[2] : pick(seat, 0.55 + x / 40),
      );
    });
    part(b, (l) => {
      l.fill(-11, -13, 10, -6, (x, y) => pick(seat, y < -10 ? 0.9 : 0.5));
      for (const x of [-15, 11]) l.fill(x, -17, x + 4, 0, (p) => pick(ICY, 0.7 - (p - x) / 9));
      l.fill(-17, -4, 16, 0, (x) => pick(ICY, 0.65 - x / 60));
    });
  };

const candles =
  (metal: C[], side: number): Paint =>
  (b) => {
    part(b, (l) => {
      l.fill(-1, -22, 0, -2, () => metal[2]);
      l.ball([-0.5, -1.4], [6, 1.9], metal);
      for (const s of [-1, 1]) {
        l.line([0, -12], [s * 9, -14], 1.4, metal[1]);
        l.line([s * 9, -14], [s * 9, -20], 1.4, metal[2]);
      }
      for (const x of [-9, 0, 9]) {
        l.box(x - 2, -22, x + 1, -21, metal[3]);
        l.box(x - 1, -29, x, -23, hex("fffaf0"));
      }
    });
    for (const x of [-9, 0, 9])
      part(
        b,
        (l) => l.ball([x - 0.5 + side * 0.7, -32], [1.5, 2.6], [FLAME[1], FLAME[2], FLAME[3]], [0, 0.6]),
        hex("b8401c"),
      );
  };

const books =
  (covers: C[][]): Paint =>
  (b) => {
    covers.forEach((c, k) =>
      part(b, (l) => {
        const [x, y] = [[0, 1.6, -1][k], -k * 5];
        l.fill(x - 10, y - 5, x + 9, y, (p, v) =>
          p > x + 6 && v > y - 4 && v < y - 0.6 ? hex("fffaf0") : pick(c, 0.6 + (p - x) / 40),
        );
        l.box(x - 7, y - 5, x - 6, y, BRASS[2]);
      }),
    );
  };

const plant =
  (pot: C[]): Paint =>
  (b) => {
    for (const [x, h, lean] of [
      [-3, 13, -7],
      [3, 13, 7],
      [0, 19, 0],
      [-1, 16, -4],
      [1, 16, 4],
    ])
      part(b, (l) =>
        l.fill(-14, -10 - h, 14, -8, (p, y) => {
          const t = (-9 - y) / h;
          return Math.abs(p - x - lean * t * t) < 1.9 * (1 - t) + 0.5 ? pick(ICY, 0.5 + t / 2) : null;
        }),
      );
    part(b, (l) => {
      l.fill(-7, -10, 6, 0, (x, y) =>
        Math.abs(x + 0.5) < 7 - (y + 10) * 0.24 ? pick(pot, 0.6 + x / 20) : null,
      );
      l.box(-8, -11, 7, -9, pot[2]);
    });
  };

const chair =
  (seat: C[]): Paint =>
  (b) => {
    part(b, (l) => {
      for (const x of [-7, 6]) l.box(x, -9, x + 1, 0, PLANKS[2]);
      l.fill(-8, -26, 8, -9, (x, y) =>
        y < -21 && Math.hypot(x / 8.6, (y + 20) / 6) > 1
          ? null
          : Math.abs(x) > 5.6 || y < -23
            ? PLANKS[3]
            : pick(seat, 0.6 + x / 20),
      );
    });
    part(b, (l) => l.fill(-9, -12, 9, -8, (x, y) => pick(seat, y < -10 ? 0.9 : 0.45)));
  };

export const CASTLE: [string, Paint][] = [
  ["pillar", pillar(54)],
  ["pillar-short", pillar(34)],
  ["statue", statue],
  ...moved("banner", (side) => banner(REDS, side)),
  ...moved("banner-1", (side) => banner(BLUES, side)),
  ...moved("banner-2", (side) => banner(GREENS, side)),
  ...moved("brazier", brazier),
  ...looks("armour", [armour(REDS), armour(GREENS), armour(BRASS)]),
  ...looks("throne", [throne(REDS), throne(BLUES)]),
  ["swan-0", swan],
  ...moved("candles-0", (side) => candles(BRASS, side)),
  ...moved("candles-1", (side) => candles(TIN, side)),
  ["ruin-0", ruin],
  ...looks("books", [books([GREENS, RED, REDS]), books([REDS, BLUES, GREENS])]),
  ...looks("ice-plant", [plant(BLUES), plant(REDS)]),
  ...looks("chair", [chair(REDS), chair(GREENS)]),
];
