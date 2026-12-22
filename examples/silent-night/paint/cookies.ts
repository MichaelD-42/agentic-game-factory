import { GOLD, hex, part, pick, ramp } from "./brush";
import { FROM, PLANKS, type Paint, REDS, TIN } from "./tones";

// The cookies the Wichtel can throw, each round (0, 0), and the hut's music box.

type Picture = [key: string, paint: Paint];
const DOUGH = ramp("8a5a38 b87c48 d9a066 f0c690");
const CHIP = hex("4a2a18");
/** A cookie of the shape `inside` says, browned at its rim, chocolate at `chips`. */
const shaped =
  (inside: (x: number, y: number) => boolean, chips: readonly (readonly [number, number])[]): Paint =>
  (b) =>
    part(b, (l) => {
      l.fill(-7, -7, 7, 7, (x, y) => (inside(x, y) ? pick(DOUGH, 0.72 - (y - x) / 20) : null));
      for (const [x, y] of chips) l.dot(x, y, CHIP);
    });
const COOKIES: Paint[] = [
  shaped(
    (x, y) => {
      const off = Math.abs(((Math.atan2(x, -y) / ((Math.PI * 2) / 5) + 10.5) % 1) - 0.5) * 2;
      return Math.hypot(x, y) < 7 - off * 3.2;
    },
    [
      [0, -3],
      [-2, 1],
      [2, 1],
    ],
  ),
  shaped(
    (x, y) => {
      const [u, v] = [x / 5.6, -(y - 0.6) / 5.6];
      return (u * u + v * v - 0.62) ** 3 - u * u * v ** 3 < 0;
    },
    [
      [-3, -2],
      [2, -2],
      [0, 1],
    ],
  ),
  (b) => {
    part(b, (l) => {
      l.ball([0, -4], [3, 2.8], DOUGH, FROM);
      l.ball([0, 1], [2.6, 3], DOUGH, FROM);
      for (const s of [-1, 1]) {
        l.ball([s * 3.8, -0.4], [2, 1.4], DOUGH, FROM);
        l.ball([s * 2.4, 4.6], [1.6, 2], DOUGH, FROM);
      }
    });
    for (const [x, y] of [
      [-1, -4],
      [1, -4],
      [0, 0],
      [0, 2],
    ])
      b.dot(x, y, CHIP);
  },
  shaped(
    (x, y) => Math.hypot(x, y) < 6.2 && Math.hypot(x - 3, y + 1.6) > 4.6,
    [
      [-4, -1],
      [-3, 2],
      [0, 4],
    ],
  ),
];
/** A little chest with a handle, its lid open on the turning drum. */
const musicBox: Paint = (b) => {
  part(b, (l) => {
    l.fill(-7, -13, 7, -7, (x, y) => pick(PLANKS, 0.75 - (y + 13) / 12 + x / 40));
    l.ball([0, -10], [2, 1.7], [hex("f472b6")]);
  });
  part(b, (l) => {
    l.fill(-7, -6, 7, 0, (x) => pick(PLANKS, 0.6 + x / 26));
    l.box(-6, -6, 6, -5, GOLD[1]);
    for (let x = -5; x <= 5; x += 2) l.dot(x, -6, GOLD[3]);
    l.box(-1, -3, 1, -2, GOLD[2]);
  });
  part(b, (l) => {
    l.line([7, -3], [10, -3], 1.2, TIN[3]);
    l.line([10, -3], [10, -7], 1.2, TIN[3]);
    l.ball([10, -8], [1.3, 1.3], REDS, FROM);
  });
};

export const KEEPSAKES: Picture[] = [
  ...COOKIES.map((paint, k): Picture => [`cookie-${k + 1}`, paint]),
  ["music-box", musicBox],
];
