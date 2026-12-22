import { OUT, SNOWR, hex, part, pick, ramp, shade } from "./brush";
import { FROM, PLANKS, type Paint, REDS, TIN, capped } from "./tones";

// The animals of the snowy mountain, each foot at (0, 0); `side`: 0, or 1 and -1 for the frames of its move.

export const ROCK = ramp("2c3650 445070 62719a 8a9abf b4c2de");
const FUR = ramp("5a3a22 8a5e38 b88752 dcb27c");
const HORN = ramp("3f3428 6a5a44 98866a");

/** A marmot out of its burrow: looking about, up on its toes, or down to the eyes. */
export const marmot =
  (side: number): Paint =>
  (b) => {
    const up = [6, 0, 3][side + 1];
    part(b, (l) => {
      l.ball([0, -2], [13, 5], SNOWR, FROM);
      l.ball([0, -3.4], [7.4, 2.6], [hex("1c2438"), hex("2c3650")]);
    });
    part(b, (l) => {
      l.fill(-5, -18 + up, 5, -2.6, (x, y) =>
        Math.hypot(x / 5, Math.min(0, (y + 12 - up) / 6)) < 1 ? pick(FUR, 0.6 - x / 14) : null,
      );
      l.ball([0, -14 + up], [5.4, 5], FUR, FROM, { fuzz: 0.1 });
      for (const s of [-1, 1]) {
        l.ball([s * 4.2, -18 + up], [1.6, 1.6], FUR, FROM);
        l.ball([s * 2 + side * 0.8, -15 + up], [1, 1.4], [OUT]);
        l.dot(s * 2 + side * 0.8, -15.8 + up, hex("ffffff"));
      }
      l.ball([side * 0.8, -12 + up], [2.6, 1.8], ramp("d8c0a0 f4e4d0"), FROM);
      l.dot(side * 0.8, -12.8 + up, OUT, 1.8);
      if (up < 3) l.box(-0.8, -10.8 + up, 0.6, -9.4 + up, hex("ffffff"));
    });
    if (up < 6)
      part(b, (l) => {
        for (const s of [-1, 1]) l.ball([s * 3.4, -6 + up], [1.8, 1.4], FUR, FROM);
      });
    part(
      b,
      (l) =>
        l.fill(-9, -3, 9, 1, (x, y) =>
          y > -2.4 + Math.sin(x * 1.3) * 0.7 ? pick(SNOWR, 0.85 - x / 40) : null,
        ),
      null,
    );
    shade(b, 0, 0, 14);
  };

/** An ibex on a ledge, chewing, its horns swept far back. */
export const ibex =
  (side: number): Paint =>
  (b) => {
    part(b, (l) => {
      l.fill(-15, -9, 15, 0, (x, y) =>
        Math.abs(x) > 15 - (y + 9 < 3 ? 2 : 0)
          ? null
          : y < -6.6
            ? SNOWR[4]
            : pick(ROCK, 0.6 - x / 40 + (Math.floor(x / 5) % 2) * 0.14),
      );
    });
    part(b, (l) => {
      for (const x of [-8, -5, 4, 7])
        l.line([x, -16], [x + (x > 0 ? 0.6 : -0.6), -9], 1.8, FUR[x % 2 ? 0 : 1]);
      l.ball([0, -19], [10, 5.4], FUR, FROM, { fuzz: 0.08 });
      l.line([-9, -21], [-11.6, -19], 2, FUR[1]);
      l.line([7, -20], [11, -28], 5, FUR[2]);
      l.ball([1, -15.6], [7, 1.8], ramp("d8c0a0 f0dcc0"), FROM);
    });
    part(b, (l) => {
      for (const s of [0, 2.4])
        for (let a = 0; a < 2.3; a += 0.05)
          l.dot(
            11 + s - a * 6,
            -32 - Math.sin(a * 1.25) * 8,
            HORN[a % 0.4 < 0.14 ? 0 : s ? 2 : 1],
            2.6 - a * 0.6,
          );
    });
    part(b, (l) => {
      l.ball([13, -29.6], [5, 3.4], FUR, FROM);
      l.ball([16.6, -28 + side * 0.7], [2.8, 2], ramp("d8c0a0 f0dcc0"), FROM);
      l.line([9, -30], [5.6, -29], 1.8, FUR[1]);
      l.dot(13, -30.6, OUT, 1.6);
      l.line([15, -25.6 + side * 0.7], [15, -22.4], 1.8, FUR[0]); // its beard
    });
    shade(b, 0, 0, 17);
  };

/** A rescue dog sitting in the snow, its little cask on its collar, its tail going. */
export const rescuer =
  (side: number): Paint =>
  (b) => {
    const [white, red] = [ramp("b8c0d0 dfe4ee f6f8fc ffffff"), ramp("6a3418 9c5426 c87838 e8a468")];
    part(b, (l) => l.line([-9, -4], [-15, -7 - side * 3], 3.4, red[2]));
    part(b, (l) => {
      l.ball([-4, -7], [8, 7], red, FROM, { fuzz: 0.08 });
      l.ball([2, -9], [6.4, 8], white, FROM, { fuzz: 0.08 });
      for (const x of [0, 5]) l.fill(x - 1.8, -8, x + 1.8, 0, (p) => pick(white, 0.7 - (p - x) / 8));
      l.ball([-6, -1.6], [5, 2.2], white, FROM);
    });
    part(b, (l) => {
      l.ball([3, -20], [7.4, 6.4], red, FROM);
      l.fill(1, -26, 5, -14, (x, y) => (Math.abs(x - 3) < 1 + (y + 26) * 0.2 ? white[3] : null));
      l.ball([4, -16.6], [4.8, 3.2], white, FROM);
      for (const s of [-1, 1]) {
        l.ball([3 + s * 7.4, -19], [2.4, 4.6], red.slice(0, 3), FROM);
        l.ball([3 + s * 3.2, -21], [1.1, 1.4], [OUT]);
      }
      l.ball([4, -18.4], [1.8, 1.2], [OUT]);
      if (side >= 0) l.ball([4.4, -13.6], [1.5, 1.9], ramp("d86a80 f49ab0"), FROM);
    });
    part(b, (l) => {
      l.box(-1.4, -12.6, 8, -11.4, REDS[2]);
      l.fill(0.6, -11.4, 7.6, -7, (x, y) => (x < 1.8 || x > 6.4 ? TIN[2] : pick(PLANKS, 0.8 - (y + 11) / 7)));
      l.box(3.4, -10.6, 4.6, -7.8, hex("ffffff"));
      l.box(2.6, -9.6, 5.4, -8.8, hex("ffffff"));
    });
    capped(b, -12, 9, 0, 1.4);
    shade(b, 0, 0, 14);
  };
