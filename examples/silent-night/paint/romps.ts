import { GOLD, type Layer, SNOWR, hex, part, pick, ramp, shade, view } from "./brush";
import { mug } from "./cocoa";
import { kidsled } from "./folk";
import { FROM, REDS, SILK, TIN, type Paint } from "./tones";
import { present } from "./parcel";

// The night's three toys: the cocoa that makes him a giant, the snowball he rolls ever bigger, and the present he bounces off.

type Picture = [key: string, paint: Paint];

/** Two marshmallows and a heart of cream more than any other mug: it stands higher than he does. */
const bigMug: Paint = (b) => {
  part(b, (l) => mug(l, -3, 0, 34));
  part(b, (l) => {
    l.ball([4, -34], [6, 4.4], SNOWR, FROM);
    l.ball([-14, -33.4], [4.6, 3.6], SILK, FROM);
  });
  part(b, (l) => {
    l.fill(-10, -19, 4, -7, (x, y) => {
      const [u, v] = [Math.abs(x + 3) / 6, (y + 14) / 6];
      return v < 1 - u && v > -0.55 - Math.sqrt(Math.max(0, 0.25 - (u - 0.5) ** 2)) ? SNOWR[4] : null;
    });
  });
  shade(b, 0, 0, 20);
};

/** A present whose lid is a sprung red cushion, pressed `down` px as he lands on it. */
const bouncer =
  (down: number): Paint =>
  (b) => {
    part(b, (l) =>
      l.fill(-19, -17, 19, 0, (x, y) =>
        Math.abs(x) < 3 || Math.abs(y + 8) < 1.6
          ? pick(GOLD, 0.7 + x / 60)
          : pick(REDS, 0.62 + x / 50 - (y + 17) / 60),
      ),
    );
    part(b, (l) => {
      for (const x of [-13, 0, 13])
        for (let k = 0; k < 9 - down; k++) l.box(x - 3, -18 - k, x + 3, -18 - k, TIN[k % 2 ? 1 : 4]);
    });
    part(b, (l) => {
      l.ball([0, -28 + down], [21, 4.6], REDS, FROM);
      l.fill(-21, -29 + down, 21, -27 + down, (x) => (Math.abs(x) > 20 ? null : pick(GOLD, 0.8 + x / 70)));
      l.ball([0, -31 + down], [16, 3], ramp("c8423b f07a62 ffb09a"), FROM);
    });
    shade(b, 0, 0, 21);
  };

/** The rolled ball, `r` px big, a quarter turn each frame, bits of the wood in it. */
const ball = (l: Layer, r: number, turn: number) => {
  const y = -44; // the sheet's canvas ends 12 px under the feet
  part(l, (b) => {
    b.ball([0, y], [r, r], SNOWR, FROM, { fuzz: 0.04 });
    for (const [far, from, long] of [
      [0.55, 0, 1.6],
      [0.8, 2.4, 1.1],
      [0.74, 4.4, 0.9],
    ])
      for (let k = 0; k < long; k += 1 / r) {
        const a = turn + from + k;
        b.dot(Math.cos(a) * r * far, y + Math.sin(a) * r * far, SNOWR[1], r > 20 ? 1.5 : 1);
      }
    for (const [far, a] of [
      [0.35, 1],
      [0.62, 2.9],
      [0.5, 5],
    ])
      b.line(
        [Math.cos(turn + a) * r * far, y + Math.sin(turn + a) * r * far],
        [Math.cos(turn + a) * r * far + 3, y + Math.sin(turn + a) * r * far - 2],
        1.2,
        ramp("4a7a4e 6b4a2c")[a > 2 && a < 4 ? 1 : 0],
      );
  });
};
export const BALL_SIZES = [8, 13, 18, 23, 28, 34];

/** Centred on (0, 0), but lifted so its lower half fits the canvas. */
const lifted =
  (paint: Paint): Paint =>
  (l) => {
    view.oy -= 20;
    paint(l);
    view.oy += 20;
  };

/** Lumi's frost flower, lying in the snow. */
const frostflower: Paint = (b) =>
  part(b, (l) => {
    const ice = ramp("5f8fd0 9cc8f4 e8f6ff");
    for (let k = 0; k < 6; k++) {
      const a = (k * Math.PI) / 3 + 0.26;
      const [x, y] = [Math.cos(a) * 9, Math.sin(a) * 5.4]; // seen from above and before
      l.line([0, 0], [x, y], 1.4, ice[1]);
      l.dot(x, y, ice[2], 2);
      l.dot(x * 0.55 - y * 0.4, y * 0.55 + x * 0.2, ice[2]);
      l.dot(x * 0.55 + y * 0.4, y * 0.55 - x * 0.2, ice[2]);
    }
    l.ball([0, 0], [2, 1.6], [ice[2], hex("ffffff")], FROM);
  });

export const ROMPS: Picture[] = [
  ["elfsled", kidsled],
  ["frostflower", frostflower],
  ["bigmug", bigMug],
  ["bouncer-0", bouncer(0)],
  ["bouncer-1", bouncer(5)],
  ["gift-giant", lifted(present(38))],
  ...BALL_SIZES.flatMap((r, k) =>
    [0, 1, 2, 3].map((turn): Picture => [`bigball-${k}-${turn}`, (l) => ball(l, r, (turn * Math.PI) / 2)]),
  ),
];
