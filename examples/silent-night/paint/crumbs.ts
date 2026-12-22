import { type C, GOLD, type Layer, SNOWR, WOOD, hex, part, pick, ramp } from "./brush";
import { FROM } from "./faces";

// The crumbs calmed grumps drop, five kinds and each with a glint, and the hut's cookie jar, fuller the more are kept.

type Paint = (l: Layer) => void;
type Picture = [key: string, paint: Paint];
const CRUST = ramp("a8682c d89848 f4c878 fff0c0");
const SPICE = ramp("6a3a1c 9a5a2c c4803f e0a868");
const PINK = ramp("c8508e f472b6 fbaad2 ffe0f0");
const dots = (l: Layer, color: C, at: readonly (readonly [number, number])[]) => {
  for (const [x, y] of at) l.dot(x, y, color);
};

/** A bitten-off piece, its edge uneven, with chocolate chips. */
const chunk: Paint = (b) =>
  part(b, (l) => {
    l.fill(-6, -6, 6, 6, (x, y) => {
      const r = 4.9 + Math.sin(Math.atan2(y, x) * 4 + 1) * 0.7;
      return Math.hypot(x, y * 1.1) > r || Math.hypot(x - 5, y + 4) < 2.6
        ? null
        : pick(CRUST, 0.8 - (x + y) / 18);
    });
    for (const [x, y] of [
      [-2, -1],
      [1, 2],
    ])
      l.box(x, y, x + 1, y + 1, WOOD[0]);
  });

const star: Paint = (b) => {
  part(b, (l) =>
    l.fill(-6, -6, 6, 6, (x, y) => {
      const off = Math.abs(((Math.atan2(x, -y) / ((Math.PI * 2) / 5) + 10.5) % 1) - 0.5) * 2; // 0 at a point, 1 between two
      return Math.hypot(x, y) > 6.2 - off * 2.6 ? null : pick(CRUST, 0.85 - (x + y) / 18);
    }),
  );
  dots(b, hex("ffffff"), [
    [0, -3],
    [-2, 0],
    [2, 0],
    [0, 2],
  ]);
};

/** A gingerbread man: a round head, arms out, two legs. */
const spice: Paint = (b) => {
  part(b, (l) => {
    l.ball([0, -4], [2.8, 2.6], SPICE, FROM);
    l.box(-5, -1, 5, 0, SPICE[2]);
    l.box(-2, -1, 2, 3, SPICE[2]);
    l.box(-4, 3, -2, 5, SPICE[1]);
    l.box(2, 3, 4, 5, SPICE[1]);
  });
  dots(b, hex("ffffff"), [
    [-1, -4],
    [1, -4],
    [-5, 0],
    [5, 0],
    [0, 2],
  ]);
  b.dot(0, 0, hex("d8404a"));
};

const iced: Paint = (b) => {
  part(b, (l) => {
    l.ball([0, 1], [5.4, 4.4], CRUST, FROM);
    l.ball([0, -0.6], [4.8, 3.4], PINK, FROM);
  });
  for (const [x, y, c] of [
    [-2, -2, "fde68a"],
    [1, -1, "58a4ec"],
    [3, 0, "ffffff"],
    [-1, 1, "5cc27a"],
  ] as const)
    b.dot(x, y, hex(c));
};

const jam: Paint = (b) => {
  part(b, (l) => l.ball([0, 0], [5.4, 5], CRUST, FROM));
  b.ball([0, 0], [2.8, 2.6], ramp("a01c28 d8303c ff7a78"), FROM);
  b.dot(-1, -1, hex("ffffff"));
};

/** The same with a glint on its corner, inside its own edge so it does not jump. */
const glinting =
  (paint: Paint): Paint =>
  (b) => {
    paint(b);
    b.box(-3, -5, -3, 0, hex("ffffff"));
    b.box(-5, -3, 0, -3, hex("ffffff"));
    b.box(-4, -4, -2, -2, hex("fffbe0"));
  };

/** A glass jar with a red lid on its own little shelf, `full` 0 to 3. */
const jar =
  (full: number): Paint =>
  (b) => {
    part(b, (l) => l.fill(-12, 0, 12, 2, (x) => pick(WOOD, 0.9 - (x + 12) / 40)));
    part(b, (l) =>
      l.fill(-10, -21, 10, -1, (x, y) =>
        Math.abs(x) > 9.4 - Math.max(0, -17 - y) * 0.8
          ? null
          : pick(ramp("4a6a94 6f94bc 9cc0dc"), 0.6 - (x + 10) / 30),
      ),
    );
    for (let row = 0; row < full; row++)
      for (let k = 0; k < 3; k++) {
        const [cx, cy] = [-5 + k * 5, -4 - row * 5];
        const tone = [CRUST, SPICE, PINK][(row + 2 * k) % 3];
        b.ball([cx, cy], [3.2, 2.8], tone, FROM);
        b.dot(cx + 1, cy + 1, WOOD[0]);
      }
    b.line([-7, -16], [-7, -5], 1, hex("eef8ff"));
    part(b, (l) => {
      l.fill(-9, -25, 9, -21, (x) => pick(ramp("7a1a20 b5343c dc6a64"), 0.85 - (x + 9) / 26));
      l.ball([0, -26], [2.4, 2], GOLD, FROM);
    });
    b.box(-9, -21, 9, -21, SNOWR[2]);
  };

export const CRUMBS: Picture[] = [
  ...[chunk, star, spice, iced, jam].flatMap((paint, k): Picture[] => [
    [`crumb-${k}`, paint],
    [`crumb-${k}~1`, glinting(paint)],
  ]),
  ...[0, 1, 2, 3].map((full): Picture => [`jar-${full}`, jar(full)]),
];
