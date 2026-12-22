import { trapped } from "./globe";
import { type At, type C, INK, type Layer, OUT, RED, SNOWR, hex, part, pick, ramp } from "./brush";
import { FROM, PINK, type Stance, coloured, feet, glare, lit, maw } from "./faces";

// Two furry bosses at the night's size, their feet on y 0: the Choirmaster and the Humbug King; the Frost Grump is in rime.ts.

const MOSS = ramp("2c3a30 44583f 5d7a56 84a072 b0c894");
const SHADOW = ramp("18231f 26352d 35503f 4c6e54 6f9070");
const ICE = ramp("3d5890 5f7cb0 93abd0 c9daee f2f8fd ffffff");

/** Fur marks scattered over a body: little v's, lit towards the light. */
export const marks = (l: Layer, [x, y]: At, [rx, ry]: At, tone: C[]) => {
  for (let row = -4; row <= 4; row++)
    for (let k = -4; k <= 4; k++) {
      const [p, v] = [x + k * rx * 0.24 + (row % 2) * rx * 0.12, y + row * ry * 0.22];
      if (Math.hypot((p - x) / rx, (v - y) / ry) > 0.8) continue;
      const c = tone[p - x - (v - y) > 0 ? 3 : 1];
      l.dot(p - 1, v, c);
      l.dot(p, v + 1, c);
      l.dot(p + 1, v, c);
    }
};
export const nose = (l: Layer, y: number, tone: C[]) => {
  l.ball([0, y], [3.8, 2.8], tone, FROM);
  for (const s of [-1, 1]) l.dot(s * 1.6 - 0.5, y + 1, OUT);
};
export const blush = (l: Layer, x: number, y: number) => {
  for (const s of [-1, 1]) l.ball([s * x, y], [2.8, 1.6], [hex("ff8ac0")]);
};

/** `baton`: down at his side, up, or stretched out as he conducts. */
export function choirmaster(
  b: Layer,
  { face = "grumpy", legs = 0, baton = "down" }: Stance & { baton?: "down" | "up" | "wag" | "out" },
) {
  const fur = coloured(face, MOSS);
  feet(b, 7, fur, legs, [6, 7]);
  const hand = { down: [22, -14], up: [21, -46], wag: [25, -42], out: [28, -27] }[baton] as unknown as At;
  part(b, (l) => {
    l.line([-15, -26], [-20, -13], 7, INK[1]);
    l.ball([-20, -11], [4, 4], fur, FROM);
  });
  part(b, (l) => {
    l.fill(-19, -31, 19, -6, (x, y) => {
      const u = Math.abs(x);
      if (u > 14 + (y + 31) * 0.18 || y > -8 - Math.max(0, 6 - Math.abs(u - 9)) * 0.1) return null;
      return u < 6 - (y + 31) * 0.1 ? pick(SNOWR, 0.75 + x / 26) : pick(INK, 0.5 + x / 40);
    });
    for (const y of [-19, -14]) l.dot(-0.5, y, OUT, 2);
  });
  part(b, (l) => {
    l.line([14, -26], hand, 7, INK[2]);
    l.ball(hand, [4, 4], fur, FROM);
  });
  part(b, (l) => {
    const [x, y] = hand;
    const tip =
      baton === "down"
        ? [x + 7, y + 7]
        : baton === "out"
          ? [x + 13, y - 2]
          : [x + (baton === "wag" ? 9 : 2), y - 14];
    l.line([x, y], tip as unknown as At, 1.6, hex("f4efd8"));
  });
  part(b, (l) => {
    l.ball([0, -41], [20, 15], fur, FROM, { fuzz: 0.1 });
    marks(l, [0, -41], [20, 15], fur);
    glare(l, [0, -43], { gap: 8, r: 3.6, face, iris: ramp("8a9c3a c9d95a f2f7a0 ffffe0") });
    nose(l, -37, fur);
    maw(l, [0, -31.5], 8, face);
    if (face === "calm") blush(l, 14, -38);
  });
  part(b, (l) =>
    l.fill(-17, -29, 17, -23, (x, y) =>
      Math.abs(y + 27 - Math.cos(x / 11) * 1.6) < 2 ? ((x + 40) % 6 < 3 ? RED[2] : SNOWR[3]) : null,
    ),
  );
  const felt = coloured(face, INK);
  part(b, (l) => {
    l.fill(-12, -69, 12, -54, (x, y) =>
      Math.abs(x) < 10.4 + Math.abs(y + 60) * 0.1
        ? y > -60 && y < -56
          ? lit(RED, x, 12)
          : pick(felt, 0.45 + x / 26)
        : null,
    );
  });
  part(b, (l) => l.fill(-17, -55, 17, -52, (x) => (Math.abs(x) < 16 ? pick(felt, 0.8 + x / 60) : null)));
}

const crown = (b: Layer, y: number) =>
  part(b, (l) => {
    l.fill(-17, y - 16, 17, y, (x, v) => {
      const k = Math.max(-2, Math.min(2, Math.round(x / 7.6)));
      const off = Math.abs(x - k * 7.6);
      if (Math.abs(x) > 16 || v < y - 15 + Math.abs(k) * 1.6 + off * 2.2) return null;
      return v > y - 1 || Math.abs(v - y + 6) < 0.6
        ? ICE[1]
        : pick(ICE, (x < k * 7.6 ? 0.85 : 0.45) + (y - v) / 60);
    });
    for (const k of [-1, 0, 1]) {
      l.ball([k * 8, y - 3], [1.9, 1.9], ramp("7a1f2a c8423b ff8a7a"), FROM);
      l.dot(k * 8, y - 4, hex("ffffff"));
    }
  });

export function king(b: Layer, { face = "grumpy", legs = 0, holds = false }: Stance & { holds?: boolean }) {
  const fur = coloured(face, SHADOW);
  feet(b, 11, fur, legs, [8.6, 8]);
  part(b, (l) => {
    for (const s of [-1, 1]) {
      l.ball([s * 19, -61], [7, 7.4], fur, FROM, { fuzz: 0.1 });
      l.ball([s * 19, -60], [3.6, 4], face === "calm" ? [PINK[4]] : ramp("3a2230 7a4454"));
    }
  });
  part(b, (l) => {
    l.ball([0, -35], [28, 31], fur, FROM, { fuzz: 0.08 });
    marks(l, [0, -30], [27, 30], fur);
    glare(l, [0, -49], { gap: 11, r: 5, face });
    nose(l, -41, fur);
    maw(l, [0, -33.5], 13, face);
    if (face === "calm") blush(l, 19, -41);
  });
  const paw = holds ? ([-29, -24] as const) : ([-26, -19] as const);
  part(b, (l) => {
    for (const [s, [x, y]] of [
      [-1, paw],
      [1, [26, -19] as const],
    ] as const) {
      l.ball([s * 24, -30], [6, 9], fur, FROM, { fuzz: 0.12 });
      l.ball([x, y], [6.4, 5.4], fur, FROM, { fuzz: 0.12 });
      for (const k of [-3, 0, 3]) l.dot(x + k, y + 4, OUT, 1.4);
    }
  });
  if (holds) trapped(b, paw[0] - 1, paw[1] - 3);
  crown(b, -60);
}
