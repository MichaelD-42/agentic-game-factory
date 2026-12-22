import { type C, GOLD, SNOWR, hex, part, pick } from "./brush";
import { FROM, PLANKS, type Paint, TIN, boards, capped, post } from "./tones";

// What stands about in the village's yards, its foot at (0, 0).

export const fence: Paint = (b) => {
  part(b, (l) => {
    for (const y of [-12, -6]) boards(l, [-20, y, 20, y + 2], PLANKS, 9);
    for (let x = -18; x <= 18; x += 9) {
      l.fill(x - 2, -17, x + 1, 0, (p) => pick(PLANKS, 0.55 + (p - x) / 7));
      capped(l, x - 2, x + 1, -17, 2);
    }
    capped(l, -15, -11, -12, 1);
    capped(l, 3, 7, -12, 1);
  });
};

export const bench: Paint = (b) => {
  part(b, (l) => {
    for (const x of [-14, 13]) l.box(x, -8, x + 1, 0, TIN[1]);
    for (const y of [-17, -13]) boards(l, [-18, y, 18, y + 2], PLANKS, 9);
    boards(l, [-18, -8, 18, -5], PLANKS, 9);
    capped(l, -18, 18, -17, 2);
    capped(l, -16, 4, -8, 2);
  });
};

export const mailbox =
  (tin: C[]): Paint =>
  (b) => {
    part(b, (l) => post(l, 0, -14));
    part(b, (l) => {
      l.fill(-9, -24, 8, -13, (x, y) =>
        y < -20 && Math.hypot((Math.abs(x) - 5) / 4, (y + 20) / 4) > 1 && Math.abs(x) > 5
          ? null
          : pick(tin, 0.65 - (y + 24) / 26 + x / 40),
      );
      l.box(-6, -18, 3, -17, tin[0]);
      l.box(8, -24, 9, -17, GOLD[2]);
      l.box(8, -24, 12, -21, GOLD[3]);
      capped(l, -8, 7, -23, 2);
    });
    part(b, (l) => {
      l.box(-4, -20, 2, -16, hex("fffaf0"));
      l.dot(-1, -18, hex("e0483e"), 2);
    });
    capped(b, -5, 5, 0, 2);
  };

export const cart =
  (load: C[]): Paint =>
  (b) => {
    part(b, (l) => {
      for (let k = 0; k < 8; k++) l.ball([-12 + k * 3.6, -15 - (k % 3) * 1.6], [3.2, 3], load, FROM);
    });
    part(b, (l) => {
      l.line([14, -11], [21, -14], 1.8, PLANKS[2]);
      boards(l, [-16, -14, 15, -6]);
    });
    for (const x of [-9, 8])
      part(b, (l) => {
        l.ball([x, -4.4], [4.6, 4.6], PLANKS, FROM);
        l.ball([x, -4.4], [2.8, 2.8], [PLANKS[0]]);
        l.line([x - 3, -4.4], [x + 3, -4.4], 1, PLANKS[3]);
        l.line([x, -7.4], [x, -1.4], 1, PLANKS[3]);
      });
  };

export const snowfort =
  (flag: C[]): Paint =>
  (b) => {
    part(b, (l) => {
      l.line([0, -16], [0, -30], 1.2, PLANKS[1]);
      l.fill(1, -30, 9, -24, (x, y) =>
        y + 30 > (x - 1) * 0.4 && -24 - y > (x - 1) * 0.4 - 0.4 ? pick(flag, 0.8 - x / 20) : null,
      );
    });
    part(b, (l) =>
      l.fill(-20, -19, 20, 0, (x, y) => {
        if (y < -14 && Math.floor((x + 40) / 5) % 2) return null;
        const row = Math.floor((y + 20) / 5);
        if ((y + 20) % 5 < 0.9 || (x + 40 + row * 4) % 9 < 0.9) return SNOWR[0];
        return pick(SNOWR, 0.85 + x / 80 - (y + 19) / 60);
      }),
    );
    part(b, (l) => {
      for (const [x, y] of [
        [-15, -2],
        [-11, -2],
        [-13, -5],
      ])
        l.ball([x, y], [2.3, 2.3], SNOWR, FROM);
    });
  };

export const barrels: Paint = (b) => {
  for (const [x, h, r] of [
    [7, 13, 6],
    [-5, 20, 8],
  ]) {
    part(b, (l) => {
      l.fill(x - r - 1, -h, x + r + 1, 0, (p, y) => {
        const half = r - 1 + Math.sin((-y / h) * Math.PI) * 1.8;
        if (Math.abs(p - x) > half) return null;
        const band = [0.2, 0.75].some((t) => Math.abs(-y / h - t) < 0.06);
        return band ? TIN[2] : (Math.round(p) + 40) % 4 ? pick(PLANKS, 0.6 + (p - x) / r / 3) : PLANKS[1];
      });
      capped(l, x - r + 1, x + r - 1, -h, 2);
    });
  }
};
