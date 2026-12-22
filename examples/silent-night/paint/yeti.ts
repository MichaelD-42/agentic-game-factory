import { blush, marks, nose } from "./beasts";
import { type At, type C, type Layer, SNOWR, part, pick, ramp } from "./brush";
import { FUR, SKIN, woolly } from "./babyyeti";
import { FROM, type Stance, coloured, feet, glare, maw } from "./faces";

// The Grumpy Yeti, a mountain of white fur with cold blue ears, his feet on y 0.

const CLAW = ramp("2a3658 46587e 6a80aa");

/** Long hair hanging from (x, y), `n` locks over `wide` px, each ending in a point. */
const hair = (l: Layer, [x, y]: At, [wide, long]: At, fur: C[], n = 9) => {
  for (let k = 0; k < n; k++) {
    const at = x - wide + (k * 2 * wide) / (n - 1);
    const down = long * (1 - (Math.abs(at - x) / wide) ** 2 * 0.4) * (k % 2 ? 1 : 0.8);
    const half = (wide / n) * 1.5;
    l.fill(at - half, y - 3, at + half, y + down, (p, v) =>
      Math.abs(p - at) > half * (1 - Math.max(0, v - y) / down)
        ? null
        : pick(fur, 0.5 + (p - at) / half / 3.4 + (k % 3) * 0.07),
    );
  }
};

/** A long arm from the shoulder to a big blue hand, shaggy down to the wrist. */
const arm = (b: Layer, from: At, to: At, fur: C[], skin: C[]) => {
  const at = (k: number): At => [from[0] + (to[0] - from[0]) * k, from[1] + (to[1] - from[1]) * k];
  part(b, (l) => {
    l.ball(to, [7, 6.4], skin, FROM);
    for (const k of [-1, 0, 1])
      l.ball([to[0] + k * 4, to[1] + (to[1] > from[1] ? 5 : -5)], [2.4, 2.8], skin, FROM);
  });
  part(b, (l) => {
    for (const k of [0, 0.2, 0.4, 0.6, 0.78])
      l.ball(at(k), [9 - k * 2, 8.6 - k * 1.6], fur, FROM, { fuzz: 0.24 });
  });
};

/** `arms`: down beside him, up as he stomps the snow loose, beating his chest, or over his cold ears; `hat`: the bobble hat he gets. */
export type Snowy = Stance & { arms?: "down" | "up" | "chest" | "ears"; hat?: boolean; capped?: boolean };

export function yeti(
  b: Layer,
  { face = "grumpy", legs = 0, arms = "down", hat = false, capped = false }: Snowy = {},
) {
  const fur = coloured(face, FUR);
  const skin = coloured(face, SKIN);
  const hands: Record<NonNullable<Snowy["arms"]>, At> = {
    down: [32, -12],
    up: [33, -72],
    chest: [13, -36],
    ears: [25, -56],
  };
  const [hx, hy] = hands[arms];
  const both = () => {
    for (const s of [-1, 1]) arm(b, [s * 23, -36], [s * hx, hy], fur, skin);
  };
  feet(b, 13, skin, legs, [10, 8]);
  part(
    b,
    (l) => {
      for (const s of [-1, 1]) for (const k of [-1, 0, 1]) l.dot(s * 13 + k * 5 + 1, -2, CLAW[0], 1.6);
    },
    null,
  );
  if (arms === "down") both();
  part(b, (l) => {
    hair(l, [0, -14], [27, 12], fur);
    l.ball([0, -30], [28, 23], fur, FROM, { fuzz: 0.1 });
    marks(l, [0, -26], [25, 18], fur);
    l.ball([0, -22], [14, 11], [fur[3], fur[4]], FROM, { fuzz: 0.16 }); // his belly
  });
  if (arms !== "down") both();
  head(b, face, fur, skin);
  if (capped)
    part(b, (l) => {
      for (const [x, y, r] of [
        [-9, -75, 7],
        [3, -78, 9],
        [12, -73, 6],
      ])
        l.ball([x, y], [r, r * 0.62], SNOWR, FROM, { fuzz: 0.12 }); // the snow he shook loose
    });
  if (hat) woolly(b, [0, -68], 21);
}

/** His cold ears, his beard, a lock that flops over, and his face. */
function head(b: Layer, face: NonNullable<Stance["face"]>, fur: C[], skin: C[]) {
  part(b, (l) => {
    for (const s of [-1, 1]) {
      l.ball([s * 23, -60], [6, 6.6], skin, FROM); // his cold ears
      l.ball([s * 23.6, -59.4], [3, 3.6], [skin[0], skin[1]], FROM);
    }
  });
  part(b, (l) => {
    hair(l, [0, -46], [22, 13], fur, 7); // his beard
    l.ball([0, -58], [22.5, 18], fur, FROM, { fuzz: 0.12 });
    for (const [x, reach] of [
      [-4, 9],
      [1, 13],
      [6, 10],
    ])
      for (let k = 0; k <= 1; k += 0.05)
        l.ball(
          [x + reach * k * k, -74 - Math.sin(k * 2.3) * reach * 0.8],
          [4.6 - k * 3.4, 4.6 - k * 3.4],
          fur,
          FROM,
        ); // a lock that flops over
  });
  part(b, (l) => {
    l.ball([0, -56], [17, 12], skin, FROM);
    glare(l, [0, -59], { gap: 7.4, r: 4.4, face, iris: ramp("d9692f f59e42 fdd36a fff3b0"), ring: false });
    nose(l, -53.5, face === "calm" ? skin : ramp("1c2f5c 2c4a86 4a74b8 78a4dc"));
    maw(l, [0, -47.6], 9, face);
    if (face === "calm") blush(l, 13, -53);
  });
}
