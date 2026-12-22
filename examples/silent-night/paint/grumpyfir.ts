import { type At, type C, type Layer, OUT, SNOWR, hex, part, pick, ramp } from "./brush";
import { type Stance, arc, glare, maw } from "./faces";
import { BARK } from "./firs";
import { fir } from "./things";
import { FROM, type Paint } from "./tones";

// The Grumpy Fir, whom nobody ever decorated, and what he sends: roots, cones; and what the cookies hang on him.

const NEEDLES = ramp("10261f 1a3d2a 2a5f3a 3f8048 5a9c58");
const TALL = 84; // px, before his scale
const BULBS = ["ff6a5a", "7fd0ff", "f79ad0", "8ce88c"].map(hex);
const STAR = ramp("d9692f f59e42 fdd36a fff3b0");

/** `arms`: how high his branches are, -1 hanging to 1 up; `tangled`: in his own fairy lights; `lit`: his star shines. */
export type Fir = Stance & { arms?: number; tangled?: boolean; lit?: boolean };

/** A branch for an arm, from his side out to a tuft of needles and three twigs. */
const arm = (l: Layer, s: number, up: number) => {
  const [x, y]: At = [s * 17, -30];
  const hand: At = [s * (34 - Math.abs(up) * 3), y - 4 - up * 17];
  l.line([x, y], hand, 4.4, BARK[2]);
  l.line([x, y - 1], [hand[0], hand[1] - 1], 1.4, BARK[4]);
  for (const turn of [-0.7, 0, 0.7]) {
    const a = Math.atan2(hand[1] - y, hand[0] - x) + turn;
    l.line(hand, [hand[0] + Math.cos(a) * 6, hand[1] + Math.sin(a) * 6], 1.8, BARK[3]);
  }
  for (let t = 0.35; t < 0.9; t += 0.12)
    l.ball([x + (hand[0] - x) * t, y + (hand[1] - y) * t + 2.4], [3.4, 2.6], NEEDLES, FROM, { fuzz: 0.3 });
};

/** His feet: two clumps of roots, one lifted as he shuffles. */
const stumps = (l: Layer, legs: number) => {
  for (const s of [-1, 1]) {
    const up = legs === (s < 0 ? 1 : 2) ? 3 : 0;
    l.box(s * 7 - 3, -12, s * 7 + 3, -4 - up, BARK[1]);
    for (const toe of [-5, 0, 5]) l.line([s * 7, -5 - up], [s * 7 + toe, -1 - up], 3, BARK[toe < 0 ? 2 : 3]);
  }
};

/** A five-pointed star `r` px big on his tip. */
const star = (l: Layer, [x, y]: At, r: number, tones: C[]) =>
  l.fill(x - r, y - r, x + r, y + r, (p, v) => {
    const a = Math.atan2(p - x, y - v);
    const beam = Math.abs((((a * 5) / (2 * Math.PI) + 5.5) % 1) - 0.5) * 2;
    return Math.hypot(p - x, v - y) < r * (1 - beam * 0.58) ? pick(tones, 0.85 - (v - y + r) / r / 4) : null;
  });

/** Fairy lights wound round him where he stands dizzy. */
const tangle = (b: Layer) => {
  for (const [y, half, slope] of [
    [-62, 9, 5],
    [-51, 14, -4],
    [-16, 25, 5],
  ])
    for (let x = -half, k = 0; x <= half; x += 0.5, k++) {
      const at = y + (x / half) * slope + Math.sin((x / half) * 1.5) * 2;
      b.dot(x, at, OUT, 1.2);
      if (k % 9 === 4) part(b, (l) => l.ball([x, at + 2], [1.9, 2.3], [BULBS[(k / 9) & 3], hex("ffffff")]));
    }
};

/** The Grumpy Fir on his root feet, snow for brows and beard. */
export function grumpyFir(b: Layer, { face = "grumpy", legs = 0, arms = -0.3, tangled, lit }: Fir = {}) {
  part(b, (l) => stumps(l, legs));
  part(b, (l) => {
    arm(l, -1, arms);
    arm(l, 1, face === "calm" && legs === 1 ? 1 : arms);
  });
  fir(b, 0, -5, TALL, { snow: 0.26 });
  part(b, (l) => {
    l.ball([0, -33], [15, 11], face === "calm" ? NEEDLES.slice(2) : NEEDLES.slice(0, 4), FROM, {
      fuzz: 0.16,
    }); // his face, clear of snow
    glare(l, [0, -37], { gap: 6.6, r: 4.2, face });
    l.ball([0, -31], [2.8, 2.4], BARK, FROM); // a knot for a nose
    maw(l, [0, -25], 6.4, face);
  });
  if (face !== "calm")
    for (const s of [-1, 1])
      part(b, (l) => {
        for (let k = 0; k < 9; k++) l.ball([s * (2.6 + k), -42.6 - k * 0.42], [2, 1.7], SNOWR, FROM); // bushy brows of snow
      });
  else for (const s of [-1, 1]) b.ball([s * 11.4, -31], [2.6, 1.7], ramp("e060a6 f79ad0")); // his cheeks
  if (tangled) tangle(b);
  if (lit) {
    for (let a = 0; a < 8; a++)
      b.line(
        [Math.cos((a * Math.PI) / 4) * 10, -91 + Math.sin((a * Math.PI) / 4) * 10],
        [Math.cos((a * Math.PI) / 4) * 13, -91 + Math.sin((a * Math.PI) / 4) * 13],
        1.2,
        STAR[3],
      );
    part(b, (l) => star(l, [0, -91], 8, STAR));
  }
  if (face === "dizzy") arc(b, [0, -70], 4, 1, NEEDLES[0]);
}

const root =
  (tall: number): Paint =>
  (b) => {
    part(b, (l) => {
      for (let t = 0; t <= 1; t += 0.02) {
        const r = 4.6 * (1 - t) ** 0.7 + 0.7;
        l.ball([Math.sin(t * 3.4) * 3.4, -tall * t - 1], [r, r * 0.9], BARK, FROM);
      }
      l.line([2, -tall * 0.45], [7, -tall * 0.62], 1.8, BARK[3]);
    });
    for (const x of [-6, -2.4, 2.6, 6.4]) part(b, (l) => l.ball([x, -1], [2.6, 1.9], SNOWR, FROM)); // the snow it broke
  };

/** The snow bulging, cracked red: a root comes up here. */
const rootmark: Paint = (b) => {
  b.fill(-8, -4, 8, 4, (x, y) => {
    const d = Math.hypot(x / 7.6, y / 3.6);
    return d < 0.72 ? pick(ramp("a9bcd6 d5e1ee eef4f8"), 0.8 - (y + 3) / 9) : d < 1 ? hex("e0402c") : null;
  });
  b.line([-4, 0.6], [-1, -0.8], 1, hex("9c2a2a"));
  b.line([-1, -0.8], [1.6, 0.8], 1, hex("9c2a2a"));
  b.line([1.6, 0.8], [4.6, -0.6], 1, hex("9c2a2a"));
};

const cone: Paint = (b) =>
  part(b, (l) => {
    l.ball([0, 0], [6, 8], ramp("3f2818 6b4630 94673e bd8f58"), FROM);
    for (let y = -6; y <= 6; y += 2.6)
      for (let x = -5 + ((Math.round(y / 2.6) + 4) % 2) * 1.6; x <= 5; x += 3.2)
        if (Math.hypot(x / 5.4, y / 7.4) < 1) l.line([x - 1, y], [x + 1, y], 1, hex("3f2818"));
    l.ball([-0.6, -7], [3, 1.4], SNOWR, FROM);
  });

const bauble =
  (tones: string): Paint =>
  (b) => {
    part(b, (l) => {
      l.box(-0.8, -5, 0.8, -3.4, hex("c0c8d4"));
      l.ball([0, 0], [3.6, 3.6], ramp(tones), FROM);
      l.dot(0.8, -1.8, hex("ffffff"), 1.4);
    });
  };

export const HUNG: [string, Paint][] = [
  ["root-0", root(9)],
  ["root-1", root(21)],
  ["rootmark", rootmark],
  ["cone", cone],
  ...[
    "6a1a1e b0303a e0604e ff9a80",
    "1c3c78 3a6fc0 70a8f0 b8dcff",
    "8a2a6a d050a0 f58ac8 ffd0ea",
    "5a6474 98a4b8 ccd6e4 ffffff",
  ].map((tones, k): [string, Paint] => [`deco-${k}`, bauble(tones)]),
];
