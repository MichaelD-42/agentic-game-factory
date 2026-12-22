import { type At, type C, GOLD, type Layer, SNOWR, hex, part, pick, ramp, view } from "./brush";
import { kin } from "./kin";
import type { Pose } from "./kinwear";
import type { Frame, Paint } from "./tones";

// The title's five elves, each at what she does best.

const ring = (l: Layer, x: number, y: number, side: number) => {
  for (const r of [4, 6.5])
    for (let a = -0.6; a <= 0.6; a += 0.1)
      l.dot(x + side * Math.cos(a) * r, y + Math.sin(a) * r, hex("fde68a"));
};
const flakes = (l: Layer, at: readonly At[]) => {
  for (const [x, y] of at) {
    l.dot(x - 1, y, SNOWR[2], 1);
    l.dot(x, y, SNOWR[4], 2);
  }
};
const bowl = (b: Layer, stir: number) =>
  part(b, (l) => {
    l.line([stir * 3 + 1, -6], [stir * 3 + 6, -10], 1.4, hex("c8423b"));
    l.fill(-6, -6, 6, 0, (x, y) =>
      Math.hypot(x / 5.8, (y + 6) / 5.4) < 1
        ? pick(ramp("3a5486 5f7cb0 8fb0dc c9def2"), 0.55 + x / 16)
        : null,
    );
    l.box(-6, -7, 6, -6, hex("eef4f8"));
    l.ball([-stir * 1.5, -7], [3.8, 1.3], ramp("b57a44 d9a262 efc88c"), [0.4, -0.6]);
  });
/** The little horse Tähti makes on her lap, and her mallet at (x, y), its head down where it `hits`. */
const toy = (b: Layer, [x, y]: At, hits: boolean) => {
  part(b, (l) => {
    const wood: C[] = ramp("7a4e34 a87850 d9a066 f0c890");
    l.ball([0, -4], [4, 2.4], wood, [0.4, -0.6]);
    l.line([-3, -5], [-4, -7], 2.4, wood[2]);
    l.line([-4, -7.5], [-6, -7], 2, wood[2]);
    for (const p of [-2.6, 2.4]) l.line([p, -3], [p, -1], 1.2, wood[1]);
    l.line([-5, 0], [5, 0], 1.2, hex("c8423b"));
    l.dot(-1, -6, hex("c8423b"), 2);
  });
  part(b, (l) => {
    l.line([x, y], hits ? [x - 6, y - 1] : [x, y - 7], 1.4, hex("a87850"));
    if (hits) l.box(x - 8, y - 3, x - 5, y + 2, hex("8f9cb0"));
    else l.box(x - 3, y - 9, x + 3, y - 6, hex("8f9cb0"));
  });
  if (hits)
    for (const [a, v] of [
      [-3, -12],
      [2, -14],
      [6, -12],
    ])
      b.dot(a, v, GOLD[3], 1.4);
};

type Act = [Pose, over?: Paint, rise?: number];
/** Each elf's five frames: at rest, three of her act, and a blink. */
const ACTS: Record<string, Act[]> = {
  // Aino hops, her plaits flying
  aino: [
    [{}],
    [{ up: true, fly: 1 }, undefined, 4],
    [{ up: true, fly: 3 }, undefined, 7],
    [{ fly: 5 }, undefined, 3],
    [{ blink: true }],
  ],
  // Eetu rings his two bells in turn
  eetu: [
    [{}],
    [
      {
        hands: [
          [-11, -3],
          [7, 11],
        ],
      },
      (l) => ring(l, -12, -23, -1),
    ],
    [
      {
        hands: [
          [-9, 4],
          [9, 4],
        ],
        blink: true,
      },
    ],
    [
      {
        hands: [
          [-7, 11],
          [11, -3],
        ],
      },
      (l) => ring(l, 12, -23, 1),
    ],
    [{ blink: true }],
  ],
  // Lumi throws up a handful of snow and lets it fall on her
  lumi: [
    [{}],
    [
      {
        hands: [
          [-3, 7],
          [3, 7],
        ],
      },
      (b) => part(b, (l) => l.ball([0, -8], [4, 2.8], SNOWR, [0.4, -0.6])),
    ],
    [
      { up: true },
      (l) =>
        flakes(l, [
          [-8, -24],
          [-3, -28],
          [3, -27],
          [8, -25],
          [0, -31],
        ]),
    ],
    [
      { up: true, blink: true },
      (l) =>
        flakes(l, [
          [-13, -16],
          [-7, -21],
          [12, -18],
          [6, -25],
          [-1, -27],
          [15, -9],
          [-14, -7],
        ]),
    ],
    [{ blink: true }],
  ],
  // Pipari stirs her dough
  pipari: [
    [
      {
        hands: [
          [-6, 9],
          [6, 5],
        ],
      },
      (b) => bowl(b, 0),
    ],
    [
      {
        hands: [
          [-6, 9],
          [3, 5],
        ],
      },
      (b) => bowl(b, -1),
    ],
    [
      {
        hands: [
          [-6, 9],
          [6, 5],
        ],
        blink: true,
      },
      (b) => bowl(b, 0),
    ],
    [
      {
        hands: [
          [-6, 9],
          [9, 5],
        ],
      },
      (b) => bowl(b, 1),
    ],
    [
      {
        hands: [
          [-6, 9],
          [6, 5],
        ],
        blink: true,
      },
      (b) => bowl(b, 0),
    ],
  ],
  // Tähti hammers a toy horse
  tahti: [
    [
      {
        hands: [
          [-6, 8],
          [9, 7],
        ],
      },
      (b) => toy(b, [9, -7], false),
    ],
    [
      {
        hands: [
          [-6, 8],
          [9, -1],
        ],
      },
      (b) => toy(b, [9, -15], false),
    ],
    [
      {
        hands: [
          [-6, 8],
          [8, 5],
        ],
      },
      (b) => toy(b, [8, -8], true),
    ],
    [
      {
        hands: [
          [-6, 8],
          [10, 3],
        ],
      },
      (b) => toy(b, [10, -11], false),
    ],
    [
      {
        hands: [
          [-6, 8],
          [9, 7],
        ],
        blink: true,
      },
      (b) => toy(b, [9, -7], false),
    ],
  ],
};
export const helpers = Object.entries(ACTS).flatMap(([who, acts]) =>
  acts.map(([pose, over, rise = 0]): Frame => [
    who === "eetu" || who === "pipari" ? 1.85 : 2.05, // they stand in the back row
    (b) => {
      view.oy -= rise;
      kin(b, who, pose);
      over?.(b);
      view.oy += rise;
    },
  ]),
);
