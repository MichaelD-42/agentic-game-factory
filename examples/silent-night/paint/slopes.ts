import { type At, INK, type Layer, OUT, PINK, SNOWR, hex, part, pick, ramp } from "./brush";
import { BLUES, FROM, GREENS, PLANKS, REDS, type Paint, TIN } from "./tones";

// The snowy mountain's own: a cross white hare with the snowball it rolls, and grumps who come down the slope on skis. Feet on y 0.

type Picture = [key: string, paint: Paint];

const COAT = ramp("8a9cc4 bccbe4 e6eef8 ffffff");
const EAR = hex("f0a0b4");
const MUFF = REDS;
const FURS = [
  "3c4a34 5c7050 869c74 b4c69c",
  "4a3422 74543a a07c56 ceac80",
  "40365a 66588a 9484b8 c4b8dc",
].map(ramp);
const JERSEYS = [REDS, BLUES, GREENS];

const brows = (l: Layer, [x, y]: At, gap: number) => {
  for (const s of [-1, 1]) l.line([x + s * (gap + 1.6), y - 2.6], [x + s * (gap - 1.8), y - 1], 1.2, OUT);
};

/** Two eyes and a mouth round (x, y): cross, shouting or smiling. */
const face = (l: Layer, [x, y]: At, gap: number, mood: "cross" | "shout" | "calm") => {
  for (const s of [-1, 1]) {
    if (mood === "calm")
      for (let k = -1.6; k <= 1.6; k += 0.4) l.dot(x + s * gap + k, y - 1 + k * k * 0.4, OUT);
    else {
      l.ball([x + s * gap, y], [2, 2], [hex("fff6d6"), hex("ffffff")]);
      l.dot(x + s * gap - s * 0.4, y - 0.2, OUT, 1.4);
    }
  }
  if (mood !== "calm") brows(l, [x, y], gap);
  if (mood === "shout") l.ball([x, y + 5], [2.2, 1.8], [hex("8a2432"), OUT]);
  else
    for (let k = -2; k <= 2; k += 0.4) l.dot(x + k, y + 4.6 + (mood === "calm" ? -1 : 1) * k * k * 0.25, OUT);
};

/** The hare upright behind its ball, `size` px big; `push`: it leans into it, about to let go. */
const hare =
  (frame: number, { calm = false, push = false, size = 7 } = {}): Paint =>
  (b) => {
    const coat = calm ? PINK : COAT;
    const lean = push ? 2 : 0;
    part(b, (l) => {
      for (const s of [-1, 1])
        l.ball([s * 4, -1.4 - (frame === (s > 0 ? 1 : 0) ? 1.4 : 0)], [3.6, 1.8], coat, FROM);
    });
    part(b, (l) => {
      for (const s of [-1, 1]) {
        const flop = push ? s * 6 : s * 2 + frame;
        l.line([s * 3 + lean, -24], [s * 3.4 + lean + flop, push ? -30 : -36], 4, coat[2]);
        l.line(
          [s * 3.2 + lean, -25],
          [s * 3.4 + lean + flop * 0.9, push ? -29 : -34],
          1.6,
          calm ? coat[0] : EAR,
        );
      }
    });
    part(b, (l) => {
      l.ball([0, -8], [7, 7], coat, FROM, { fuzz: 0.1 });
      l.ball([0, -7], [4, 4.6], [coat[2], coat[3]], FROM);
    });
    part(b, (l) => {
      l.box(-6 + lean, -14, 6 + lean, -12, MUFF[2]);
      l.box(3 + lean, -13, 5 + lean, -8, MUFF[1]);
    });
    part(b, (l) => {
      l.ball([lean, -19], [7.6, 6.6], coat, FROM, { fuzz: 0.08 });
      face(l, [lean, -20], 3.2, calm ? "calm" : push ? "shout" : "cross");
      l.ball([lean, -17.6], [1.3, 1], [EAR]);
      for (const s of [-1, 1]) l.dot(lean + s * 5.4, -17, EAR, 1.6);
    });
    if (calm) return;
    part(b, (l) => snow(l, [lean * 1.5, -size + 0.6], size, frame * 0.8));
    part(b, (l) => {
      for (const s of [-1, 1]) l.ball([lean + s * (size - 0.6), -size - 3], [2.4, 2.2], coat, FROM); // its paws on the ball
    });
  };

/** A snowball `r` px big with a groove that goes round as it rolls. */
const snow = (l: Layer, [x, y]: At, r: number, turn: number) => {
  l.ball([x, y], [r, r], SNOWR, FROM, { fuzz: 0.05 });
  for (let k = -0.9; k <= 0.9; k += 0.12) {
    const a = turn + k;
    l.dot(x + Math.cos(a) * r * 0.55, y + Math.sin(a) * r * 0.55, SNOWR[1]);
  }
  l.dot(x + Math.cos(turn + 3) * r * 0.4, y + Math.sin(turn + 3) * r * 0.4, SNOWR[0], 1.4);
};

/** A grump on skis, from the front or, `side`, coming from the left: knees bent, poles tucked, a bobble hat. */
const skier =
  (k: number, side: boolean, frame: number, calm: boolean): Paint =>
  (b) => {
    const fur = calm ? PINK : FURS[k % FURS.length];
    const wool = JERSEYS[(k + 1) % JERSEYS.length];
    const dip = frame * 1;
    part(b, (l) => {
      if (side) {
        l.box(-11, -1, 11, 0, wool[1]);
        l.line([11, -0.6], [14, -3.4], 1.6, wool[2]);
      } else
        for (const s of [-1, 1]) {
          l.fill(s * 4 - 1.4, -4, s * 4 + 1.2, 2, () => wool[1]);
          l.ball([s * 4, 2], [1.6, 1.4], [wool[3]]);
        }
    });
    part(b, (l) => {
      for (const s of side ? [-0.4, 0.6] : [-1, 1]) l.ball([s * 4, -3], [2.4, 2.6], INK, FROM);
    });
    for (const s of [-1, 1])
      part(b, (l) => {
        const [hx, hy] = side ? [s * 2 + 5, -10 + dip] : [s * 9, -10 + dip];
        const [tx, ty] = side ? [hx - 13, hy + 5] : [s * 11.4, -1];
        l.line([hx, hy], [tx, ty], 1, TIN[3]);
        l.ball([tx, ty], [1.8, 1], TIN, FROM);
        l.ball([hx, hy], [2, 2], wool, FROM);
      });
    part(b, (l) => {
      l.ball([0, -12 + dip], [8.6, 9], fur, FROM, { fuzz: 0.14 });
      face(l, [side ? 2.4 : 0, -14 + dip], 3.2, calm ? "calm" : "cross");
    });
    part(b, (l) => {
      l.box(side ? -8 : -7, -7 + dip, 7, -5 + dip, wool[2]); // a scarf, blown back
      if (side) l.line([-8, -7 + dip], [-13, -9 + dip + frame * 2], 2.2, wool[2]);
    });
    part(b, (l) => {
      l.fill(-7, -27 + dip, 7, -20 + dip, (x, y) =>
        Math.hypot(x / 7, (y + 20 - dip) / 7) > 1
          ? null
          : pick(Math.floor(y + 60) % 4 < 2 ? wool : SNOWR, 0.7 + x / 22),
      );
      l.box(-7.4, -21 + dip, 7, -19.4 + dip, wool[1]);
      l.ball([side ? -3 : 0, -28 + dip], [2.6, 2.4], SNOWR, FROM, { fuzz: 0.2 });
    });
    if (!calm && k % 2)
      part(b, (l) => {
        for (const s of [-1, 1])
          l.ball([(side ? 2.4 : 0) + s * 2.9, -14.4 + dip], [2.7, 2], [PLANKS[0], BLUES[2], BLUES[3]], FROM); // goggles
      });
  };

export const SKIERS = 6;
export const SLOPES: Picture[] = [
  ...[0, 1].flatMap((frame): Picture[] => [
    [`roller-${frame}`, hare(frame)],
    [`roller-${frame}-calm`, hare(frame, { calm: true })],
    [`roller-push-${frame}`, hare(frame, { push: true, size: 8.5 })],
  ]),
  ...Array.from({ length: SKIERS }, (_, k) => k).flatMap((k) =>
    [false, true].flatMap((side) =>
      [0, 1].flatMap((frame): Picture[] => {
        const key = `skier-${k}${side ? "-side" : ""}-${frame}`;
        return [
          [key, skier(k, side, frame, false)],
          [`${key}-calm`, skier(k, side, frame, true)],
        ];
      }),
    ),
  ),
];

/** The snowball let go, `r` px big, a quarter turn each frame. */
export const BALLS: Picture[] = [5, 8, 12].flatMap((r, size) =>
  [0, 1, 2, 3].map((turn): Picture => [
    `rollball-${size}-${turn}`,
    (b) => part(b, (l) => snow(l, [0, 0], r + 0.6, (turn * Math.PI) / 2)),
  ]),
);

const FOAM = ramp("5f7cb0 93abd0 c9daee f2f8fd ffffff");
/** An avalanche from the front, 68 px wide and 60 deep, its foot at 0: clouds of snow rolling over each other, thinning out behind. */
const fall =
  (frame: number): Paint =>
  (b) => {
    const puff = (l: Layer, k: number, row: number) => {
      const r = 6.4 + ((k * 7 + row * 5 + frame * 3) % 4) - row * 0.5;
      l.ball(
        [-30 + k * 8.6 + (row % 2) * 4, -r - row * 13 + Math.sin(k * 2.1 + frame * 2.1) * 2.6],
        [r, r * 0.86],
        FOAM,
        FROM,
        { fuzz: 0.12 },
      );
    };
    for (let row = 3; row >= 0; row--)
      part(
        b,
        (l) => {
          for (let k = 0; k < 8 - (row > 2 ? 1 : 0); k++)
            if (row < 2 || (k * 3 + row + frame) % 4) puff(l, k, row);
        },
        row > 1 ? null : OUT,
      );
    for (let k = 0; k < 5; k++) b.dot(-24 + k * 12, -8 - ((k * 11 + frame * 5) % 14), hex("8a9abf"), 2); // stones in it
  };
export const FALLS: Picture[] = [0, 1, 2].map((k): Picture => [`avalanche-${k}`, fall(k)]);
