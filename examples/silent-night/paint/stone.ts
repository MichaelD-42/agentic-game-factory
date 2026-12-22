import { type C, OUT, hex, part, pick } from "./brush";
import { BRASS, FROM, ICY, PLANKS, type Paint, TIN } from "./tones";

// The ice castle's pillars, statues and ruins, each foot at (0, 0).

// the ice castle
export const pillar =
  (tall: number): Paint =>
  (b) => {
    part(b, (l) => {
      l.fill(-6, -tall + 5, 5, -4, (x, y) =>
        Math.abs(((x + 12) % 4) - 1.5) < 0.8
          ? pick(ICY, 0.72 - x / 22)
          : pick(ICY, 0.5 - x / 18 + (Math.round(y * 3 + x * 5) % 17 === 0 ? 0.5 : 0)),
      );
    });
    part(b, (l) => {
      l.fill(-9, -5, 8, 0, (x) => pick(ICY, 0.7 - x / 24));
      l.fill(-8, -tall, 7, -tall + 5, (x) => pick(ICY, 0.75 - x / 24));
      for (const x of [-7, -1, 5])
        l.fill(x - 2, -tall - 5, x + 2, -tall, (p, y) =>
          Math.abs(p - x) < (y + tall + 5) * 0.42 ? pick(ICY, 0.85 - (p - x) / 9) : null,
        );
    });
    part(
      b,
      (l) => {
        for (const [x, h] of [
          [-5, 5],
          [-2, 8],
          [2, 4],
          [4, 6],
        ])
          l.fill(x - 1, -tall + 6, x + 1, -tall + 6 + h, (p, y) =>
            Math.abs(p - x) < 1.4 - ((y + tall - 6) / h) * 1.4 ? ICY[4] : null,
          );
      },
      null,
    );
  };

export const statue: Paint = (b) => {
  part(b, (l) => l.fill(-11, -6, 10, 0, (x) => pick(ICY, 0.6 - x / 34)));
  part(b, (l) => {
    l.fill(-8, -23, 8, -6, (x, y) =>
      Math.abs(x) < 4.4 + (y + 23) * 0.22 ? pick(ICY, 0.62 - x / 18 + (Math.abs(x) < 1 ? -0.2 : 0)) : null,
    );
    for (const s of [-1, 1]) l.line([s * 5, -21], [s * 5.6, -12], 2.8, ICY[s < 0 ? 3 : 1]);
    l.ball([0, -28], [5.6, 5.2], ICY, [-0.5, -0.6]);
    for (const x of [-3, 2]) l.box(x, -29, x + 0.6, -27, ICY[0]);
    l.box(-2, -25, 2, -25, ICY[0]);
    for (const x of [-4, 0, 4])
      l.fill(x - 2, -38, x + 2, -32, (p, y) => (Math.abs(p - x) < (y + 38) * 0.4 ? pick(ICY, 0.85) : null));
  });
};

export const armour =
  (plume: C[]): Paint =>
  (b) => {
    part(b, (l) => {
      l.line([11, 0], [11, -34], 1.4, PLANKS[2]);
      l.fill(8, -40, 14, -33, (x, y) => (Math.abs(x - 11) < (y + 40) * 0.42 ? TIN[4] : null));
    });
    part(b, (l) => {
      for (const s of [-1, 1]) {
        l.fill(s * 3.6 - 2.4, -10, s * 3.6 + 2, 0, (x) => pick(TIN, 0.6 + (x - s * 3.6) / 9));
        l.line([s * 7, -21], [s * 9, -13], 3, TIN[s > 0 ? 3 : 2]);
        l.ball([s * 6.4, -22], [3, 2.6], TIN, FROM);
      }
      l.fill(-6, -23, 6, -9, (x, y) =>
        Math.abs(x) < 6 - Math.max(0, y + 18) * 0.12 ? pick(TIN, 0.72 + x / 20 - (y + 23) / 40) : null,
      );
      l.box(-6, -13, 5, -12, BRASS[2]);
    });
    part(b, (l) => {
      l.ball([-1, -35], [2.4, 4.4], plume, FROM);
      l.ball([0, -28], [5, 5.4], TIN, FROM);
      l.box(-3, -29, 4, -28, OUT);
      l.box(0, -27, 0, -24, TIN[1]);
    });
  };

export const swan: Paint = (b) => {
  part(b, (l) => l.fill(-14, -4, 13, 0, (x) => pick(ICY, 0.55 - x / 50)));
  part(b, (l) => {
    l.ball([2, -9], [11, 6.4], ICY, [-0.4, -0.7]);
    l.line([-7, -11], [-9, -20], 3.4, ICY[3]);
    l.line([-9, -20], [-5, -25], 3.4, ICY[3]);
    l.ball([-6, -26], [3.6, 3], ICY, [-0.4, -0.7]);
    l.box(-12, -26, -9, -25, hex("f5a43a"));
    l.dot(-7, -27, OUT);
    for (const k of [0, 1, 2]) l.line([2 + k * 3, -15 + k], [13, -16 + k * 3], 2, ICY[4 - k]);
  });
};

export const ruin: Paint = (b) => {
  part(b, (l) =>
    l.fill(-18, -26, 18, 0, (x, y) => {
      const top =
        x < -8
          ? -25 + Math.abs(Math.round(x * 1.7) % 4)
          : x < 2
            ? -13 + (x + 8) * 0.5
            : -7 + Math.abs(Math.round(x) % 3);
      if (y < top) return null;
      const row = Math.floor((y + 30) / 5);
      return (y + 30) % 5 < 0.9 || (x + 40 + row * 4) % 9 < 0.9
        ? ICY[0]
        : pick(ICY, 0.62 - x / 60 + (y < top + 2 ? 0.3 : 0));
    }),
  );
};
