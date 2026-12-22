import { type C, type Layer, OUT, SNOWR, hex, part, pick, ramp } from "./brush";
import { BLUES, BRASS, FLAME, FROM, GREENS, ICY, PLANKS, type Paint, REDS, SILK, TIN } from "./tones";

// The child's own snowman, in layers that fit over each other, each on his foot at (0, 0).

type Picture = [key: string, paint: Paint, scale?: number];
const SIZE = 1.25; // times a prop's snowman, so he is the one they look for
const [BELLY, NECK, EYES, NOSE, BROW] = [-7, -13, -22.4, -19.4, -26.6]; // px over his foot
const STRIPES = ["c8423b", "f5832a", "f4c542", "5fb870", "5f8fd0", "8a64c8"].map(hex);

const body: Paint = (b) => {
  part(b, (l) => {
    l.ball([0, BELLY], [9, 7.6], SNOWR, FROM);
    l.ball([0, -20.4], [8, 7.6], SNOWR, FROM);
    for (const s of [-1, 1]) {
      l.ball([s * 3.2, EYES], [1.3, 1.8], [OUT]);
      l.dot(s * 3.2, EYES - 1, hex("ffffff"));
      l.ball([s * 5.4, NOSE + 0.4], [1.5, 1], [hex("f4a4b4")]);
    }
    for (let x = -3; x <= 3; x += 0.5) l.dot(x, NOSE + 3.6 - (x * x) / 6, OUT, 1);
    for (const y of [-9, -5.4]) l.ball([0, y], [1, 1], [hex("2c3650")]);
  });
};

/** A cane of red and white from a to b. */
const cane = (
  l: Layer,
  [ax, ay]: readonly [number, number],
  [bx, by]: readonly [number, number],
  w: number,
) => {
  for (let k = 0; k <= 24; k++)
    l.dot(ax + ((bx - ax) * k) / 24, ay + ((by - ay) * k) / 24, hex(k % 6 < 3 ? "c8423b" : "ffffff"), w);
};
const brim = (l: Layer, half: number, tone: C[]) =>
  l.fill(-half, BROW - 0.6, half, BROW + 1.4, (x) => pick(tone, 0.55 + x / half / 4));

const HATS: Paint[] = [
  (b) => {
    part(b, (l) => {
      l.fill(-6, BROW - 8, 6, BROW + 1, (x, y) =>
        Math.abs(x) > 4.2 + (y - BROW + 8) * 0.16 ? null : pick(TIN, 0.6 + x / 12),
      );
      l.box(-5.6, BROW, 5.6, BROW + 1, TIN[4]);
      l.box(-4.6, BROW - 5, 4.6, BROW - 4.6, TIN[0]);
    });
  }, // an old bucket
  (b) => {
    const felt = ramp("10141c 232b3a 3a465c 5a6884");
    part(b, (l) => {
      l.fill(-5.6, BROW - 10, 5.6, BROW, (x) => pick(felt, 0.5 + x / 12));
      l.box(-5.6, BROW - 2.6, 5.6, BROW - 1, REDS[2]);
      brim(l, 9, felt);
    });
    part(b, (l) => {
      for (const s of [-1, 1]) l.ball([3.4 + s * 2, BROW - 2.4], [2, 1.2], GREENS, FROM);
      l.ball([3.4, BROW - 2.2], [1.1, 1.1], REDS, FROM);
    });
  }, // a top hat with holly
  (b) => {
    part(b, (l) => {
      l.fill(-6, BROW - 8, 6, BROW + 1, (x, y) =>
        y < BROW - 3 && Math.abs(((x + 20) % 4) - 2) * 2.4 > y - BROW + 8 ? null : pick(BRASS, 0.7 + x / 16),
      );
      l.box(-6, BROW, 6, BROW + 1, BRASS[1]);
      for (const [x, c] of [
        [-4, "5f8fd0"],
        [0, "c8423b"],
        [4, "5fb870"],
      ] as const)
        l.ball([x, BROW - 1.6], [1, 1], [hex(c)]);
    });
  }, // a crown
  (b) => {
    const night = ramp("2a2458 4a3f94 6f60c4 a498e8");
    part(b, (l) => {
      l.fill(-7, BROW - 15, 8, BROW, (x, y) => {
        const up = (BROW - y) / 15;
        const bend = up ** 2 * 5;
        return Math.abs(x - bend) > 6 * (1 - up) + 0.6 ? null : pick(night, 0.55 + (x - bend) / 14);
      });
      brim(l, 9.4, night);
      for (const [x, y] of [
        [-2, BROW - 3],
        [2.4, BROW - 6],
        [2.6, BROW - 10.6],
      ])
        l.dot(x, y, hex("ffffff"), 1.6);
    });
  }, // a wizard's hat
  (b) => {
    const felt = ramp("14161e 282c3a 40465c 606a88");
    part(b, (l) => {
      l.fill(-9, BROW - 8, 9, BROW + 1, (x, y) =>
        y < BROW - 7.4 + (x * x) / 14 && y < BROW - 1.6 - Math.abs(x) * 0.4 ? null : pick(felt, 0.5 + x / 24),
      );
      for (let x = -8; x <= 8; x += 0.5) l.dot(x, BROW + 0.6 - (x * x) / 60, hex("e8bc58"), 1);
      l.ball([0, BROW - 3.6], [2, 1.7], [hex("ffffff")]);
      for (const s of [-1, 1]) l.dot(s * 0.9, BROW - 4, OUT, 1);
      l.box(-0.8, BROW - 2.4, 0.6, BROW - 1.8, hex("ffffff"));
    });
  }, // a pirate's
];

const NOSES: Paint[] = [
  (b) =>
    part(b, (l) =>
      l.fill(-1, NOSE - 1.6, 6, NOSE + 1.6, (x, y) =>
        Math.abs(y - NOSE) > 1.6 - (x + 1) * 0.22 ? null : pick(FLAME, 0.3 + (NOSE - y) / 6),
      ),
    ),
  (b) =>
    part(b, (l) => {
      l.ball([0, NOSE], [2.2, 2.1], REDS, FROM);
      l.dot(0.6, NOSE - 1, hex("ffffff"));
    }),
  (b) => part(b, (l) => cane(l, [0, NOSE - 0.4], [6, NOSE], 1.8)),
  (b) =>
    part(b, (l) =>
      l.fill(-4, NOSE - 4, 4, NOSE + 4, (x, y) => {
        const [u, v] = [x, y - NOSE];
        const off = Math.abs(((Math.atan2(u, -v) / ((Math.PI * 2) / 5) + 10.5) % 1) - 0.5) * 2;
        return Math.hypot(u, v) > 3.4 - off * 1.7 ? null : pick(SILK, 0.8 - (u + v) / 12);
      }),
    ),
  (b) =>
    part(b, (l) =>
      l.fill(-1, NOSE - 2, 6, NOSE + 2, (x, y) =>
        Math.abs(y - NOSE) > 1.8 - (x + 1) * 0.25 ? null : pick(ICY, 0.8 - (x + 1) / 14),
      ),
    ),
];

const shawl = (tone: (x: number, y: number) => C): Paint => {
  return (b) =>
    part(b, (l) => {
      l.fill(-6.6, NECK - 1.4, 6.6, NECK + 1.6, (x, y) =>
        Math.abs(x) + Math.abs(y - NECK) > 7.4 ? null : tone(x, y),
      );
      l.fill(2, NECK, 5, NECK + 8, (x, y) => (y > NECK + 7 && Math.round(x) % 2 ? null : tone(y, x)));
    });
};
const SCARVES: Paint[] = [
  shawl((x) => pick(REDS, 0.6 + (Math.floor(x + 30) % 4 < 2 ? 0.12 : -0.12))),
  shawl((x) => STRIPES[Math.floor((x + 30) / 1.7) % 6]),
  (b) =>
    part(b, (l) => {
      l.fill(-6, NECK - 3, 6, NECK + 3.4, (x, y) =>
        Math.abs(y - NECK) > 0.8 + Math.abs(x) * 0.42
          ? null
          : (Math.round(x) + Math.round(y)) % 3 === 0
            ? hex("ffffff")
            : pick(BLUES, 0.7 - (y - NECK) / 9),
      );
      l.ball([0, NECK], [1.6, 1.6], BLUES, FROM);
    }),
  (b) => {
    for (let x = -7; x <= 7; x += 0.4) b.dot(x, NECK + 3 - (x * x) / 16, hex("2a4a38"), 1.2);
    for (const [k, x] of [-6.4, -3.4, 0, 3.4, 6.4].entries())
      part(b, (l) =>
        l.ball(
          [x, NECK + 4.2 - (x * x) / 16],
          [1.2, 1.5],
          [STRIPES[[0, 4, 3, 5, 1][k]], hex("ffffff")],
          FROM,
        ),
      );
  },
  (b) => {
    part(b, (l) => {
      for (let x = -7; x <= 7; x += 1.6)
        l.ball([x, NECK + 1.6 - (x * x) / 26], [2, 1.9], GREENS, FROM, { fuzz: 0.5 });
    });
    for (const x of [-5, 0, 5])
      part(b, (l) => l.ball([x, NECK + 1.8 - (x * x) / 26], [1.1, 1.1], REDS, FROM));
  },
];

/** Where his hand is: out at his side, or up as he waves. */
const hand = (s: number, up: boolean) => (up && s > 0 ? ([15, -24] as const) : ([s * 14, -13] as const));
const twig = (l: Layer, s: number, up: boolean) => {
  const [x, y] = hand(s, up);
  l.line([s * 7, -10], [x, y], 1.4, PLANKS[1]);
  l.line([x - s * 2, y + (up && s > 0 ? 3 : 0.4)], [x + s, y + 3], 1, PLANKS[1]);
  l.line([x - s * 2, y + (up && s > 0 ? 3 : 0.4)], [x + s, y - 2.4], 1, PLANKS[1]);
};
const ARMS: ((up: boolean) => Paint)[] = [
  (up) => (b) => {
    for (const s of [-1, 1]) part(b, (l) => twig(l, s, up));
  },
  (up) => (b) => {
    for (const s of [-1, 1]) {
      const [x, y] = hand(s, up);
      part(b, (l) => l.line([s * 7, -10], [x, y], 1.4, PLANKS[1]));
      part(b, (l) => {
        l.ball([x, y - 1], [2.8, 3], REDS, FROM);
        l.ball([x - s * 2.4, y], [1.2, 1.6], REDS, FROM);
        l.box(x - 2.2, y + 1.6, x + 2, y + 2.8, SNOWR[3]);
      });
    }
  }, // mittens
  (up) => (b) => {
    for (const s of [-1, 1]) {
      const [x, y] = hand(s, up);
      part(b, (l) => {
        cane(l, [s * 7, -10], [x, y], 2.2);
        cane(l, [x, y], [x + s * 3, y + 1.4], 2.2);
        cane(l, [x + s * 3, y + 1.4], [x + s * 2.6, y + 4], 2.2);
      });
    }
  }, // candy canes
  (up) => (b) => {
    const wing = ramp("a9bcd6 d5e1ee ffffff");
    for (const s of [-1, 1])
      part(b, (l) => {
        for (let k = 0; k < 4; k++) {
          const a = (up ? 1 : 0.55) - k * 0.42;
          l.ball([s * (8 + Math.cos(a) * 4.6), -11 - Math.sin(a) * 6], [4.6 - k * 0.5, 2.4], wing, FROM);
        }
      });
  }, // an angel's wings
  (up) => (b) => {
    part(b, (l) => twig(l, -1, up));
    const [x, y] = [16, up ? -20 : -14];
    part(b, (l) => {
      l.line([7, -10], [x, y], 1.4, PLANKS[1]);
      l.line([x, y + 5], [x, y - 13], 1.2, PLANKS[3]);
      l.line([x, y + 5], [x + 2, y + 5.6], 1.2, PLANKS[3]);
    });
    part(b, (l) =>
      l.fill(x - 10, y - 21, x + 10, y - 11, (p, v) => {
        const u = (p - x) / 9.6;
        return Math.abs(u) > 1 ||
          v < y - 12 - Math.sqrt(1 - u * u) * 8 ||
          v > y - 12.6 + Math.abs(Math.sin(u * 7.8)) * 1.6
          ? null
          : Math.floor((u + 1) * 2.5) % 2
            ? pick(SNOWR, 0.8)
            : pick(REDS, 0.75 - u / 5);
      }),
    );
  }, // an umbrella
];

const layer = (kind: string, paints: Paint[]): Picture[] =>
  paints.map((paint, k) => [`mine-${kind}-${k}`, paint, SIZE]);

export const SNOWMAN: Picture[] = [
  ["mine-body", body, SIZE],
  ...layer("hat", HATS),
  ...layer("nose", NOSES),
  ...layer("scarf", SCARVES),
  ...layer(
    "arms",
    ARMS.map((arms) => arms(false)),
  ),
  ...ARMS.map((arms, k): Picture => [`mine-arms-${k}~1`, arms(true), SIZE]),
];
