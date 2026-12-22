import { type At, type C, GOLD, type Layer, OUT, SNOWR, WOOD, hex, part, pick, ramp } from "./brush";
import { FROM, type Stance, coloured, feet, glare, maw } from "./faces";
import { TIN } from "./tones";

// The Grumpy Carousel, whom nobody rides any more, and the wooden horses that gallop off it.

const PLUM = ramp("3a1c4a 5e3078 8a4ea8 b884d0 dcb8ec");
const CREAM = ramp("a88a78 d8bfa8 f4e4d0 fffaf0");
const COATS = [
  "6a1a1e a8343a e0685a f8a890",
  "1c3c78 3a6fc0 70a8f0 b8dcff",
  "1a4a34 2f7a50 68b880 b8e8b8",
].map(ramp);
const BULBS = [hex("fff0dc"), hex("6a5a78")];

/** `spin`: how far it has turned, in thirds of the way between two horses; `bare`: its horses are off; `lit`: every bulb shines. */
export type Ride = Stance & { spin?: number; bare?: boolean; lit?: boolean };

/** A wooden horse, its belly at (x, y), `u` times a small one's size, `legs` tucked or stretched. */
export function horse(l: Layer, [x, y]: At, u: number, coat: C[], legs = 0) {
  const at = (dx: number, dy: number): At => [x + dx * u, y + dy * u];
  for (const [hip, reach] of [
    [-4, -4],
    [-2.6, 0.6],
    [2.6, 0.6],
    [4.2, 4.6],
  ])
    l.line(at(hip, 1), at(hip + reach * (legs ? 1 : 0.35), legs ? 5 : 6), 1.6 * u, coat[0]);
  l.line(at(-5.4, -1.4), at(-8.6, 2.6), 2 * u, CREAM[2]);
  l.ball([x, y], [6 * u, 3 * u], coat, FROM);
  l.line(at(4.4, -1), at(6, -5.6), 3.4 * u, coat[2]);
  l.line(at(6, -7), at(9.8, -4.4), 2.8 * u, coat[2]); // a long head, nose down
  l.line(at(10, -4), at(10.4, -3.8), 2 * u, coat[3]);
  l.line(at(6, -8), at(6, -9.6), 1.2 * u, coat[1]); // its ear
  for (let t = 0; t <= 1; t += 0.25) l.dot(...at(1.4 + t * 2.6, -3.6 - t * 5), CREAM[3], 2 * u); // its mane
  l.fill(x - 2.6 * u, y - 3.6 * u, x + 1 * u, y - 0.6 * u, () => GOLD[1]); // its saddle
  l.dot(...at(6.8, -7.2), OUT, Math.max(1, 0.9 * u));
}

/** The Grumpy Carousel on two boots: a striped roof, its face on the drum in the middle, horses on brass poles round it. */
export function carousel(
  b: Layer,
  { face = "grumpy", legs = 0, spin = 0, bare = false, lit = false }: Ride = {},
) {
  feet(b, 11, WOOD, legs, [8, 7]);
  const riders = [0, 1, 2, 3, 4, 5].map((k) => {
    const a = ((k + spin / 3) * Math.PI) / 3;
    return { x: Math.cos(a) * 25, near: Math.sin(a), k };
  });
  const rides = (front: boolean) => {
    for (const { x, near, k } of riders)
      if (near > 0.05 === front && (!front || Math.abs(x) > 13)) pole(b, { x, near, k }, bare, spin);
  };
  rides(false);
  drum(b, face);
  rides(true);
  part(b, (l) => {
    l.fill(-33, -16, 33, -6, (x, y) => {
      const d = Math.hypot(x / 33, (y + 13) / 6);
      if (d > 1 && (y < -13 || Math.abs(x) > 32)) return null;
      return y > -8.5 + (1 - (x / 33) ** 2) * 2
        ? null
        : (Math.floor((x + 66) / 5.5) & 1) === 0
          ? pick(PLUM, 0.65 + x / 90)
          : pick(CREAM, 0.7 + x / 90);
    });
    l.fill(-33, -17, 33, -13, (x, y) =>
      Math.hypot(x / 33, (y + 15) / 3) < 1 ? pick(GOLD, 0.6 + x / 80) : null,
    );
  });
  roof(b, spin, lit);
}

/** Its face on the drum between floor and roof, with rouge on it once calm. */
function drum(b: Layer, face: NonNullable<Stance["face"]>) {
  const skin = coloured(face, PLUM);
  part(b, (l) => {
    l.fill(-19, -56, 19, -13, (x) => pick(skin, 0.62 + x / 52));
    for (const s of [-1, 1]) l.fill(s * 18 - 1, -56, s * 18 + 1, -13, () => GOLD[1]);
    glare(l, [0, -40], { gap: 8, r: 4.6, face });
    l.ball([0, -33.6], [2.8, 2.4], ramp("8a2432 d04a4a f59a8a"), FROM);
    maw(l, [0, -25], 9, face);
  });
  if (face === "calm") for (const s of [-1, 1]) b.ball([s * 14, -32], [2.8, 1.8], [hex("ff8ac0")]);
}

type Rider = { x: number; near: number; k: number };
/** A brass pole at `x`, `near` -1 behind to 1 before the drum, a horse on it going up and down. */
function pole(b: Layer, { x, near, k }: Rider, bare: boolean, spin: number) {
  const foot = -14 + near * 2.4;
  part(
    b,
    (l) => l.fill(x - 0.9, -58, x + 0.8, foot, (p, y) => ((y + 80) % 5 < 2 ? GOLD[1] : GOLD[3])),
    near > 0 ? OUT : null,
  );
  if (bare) return;
  const up = Math.sin(k * 2.1 + spin) * 4;
  if (Math.abs(x) > 14)
    part(b, (l) => horse(l, [x, -28 + near * 3 + up], near > 0 ? 1.15 : 0.95, COATS[k % 3], k & 1));
}

/** The striped roof with its scalloped edge, bulbs along it and a flag on top. */
function roof(b: Layer, spin: number, lit: boolean) {
  part(b, (l) => {
    l.fill(-37, -82, 37, -50, (x, y) => {
      const t = Math.max(0, y + 82) / 26;
      const half = 4 + t ** 1.25 * 32;
      const stripe = Math.floor(((x / Math.max(half, 1) + 1) / 2) * 9 + spin / 3 + 9) & 1;
      if (y > -56) {
        const scallop = Math.abs((((x + 37 + spin) % 8) + 8) % 8) - 4;
        return Math.abs(x) < 36 && y < -51 - Math.abs(scallop) * 0.7 ? (stripe ? PLUM[3] : CREAM[3]) : null;
      }
      return Math.abs(x) > half ? null : pick(stripe ? PLUM : CREAM, 0.72 + x / 110 - t * 0.12);
    });
    l.fill(-37, -57, 37, -55, (x) => pick(GOLD, 0.6 + x / 90));
  });
  for (let k = 0; k < 9; k++)
    part(b, (l) =>
      l.ball(
        [-32 + k * 8, -56],
        [1.9, 1.9],
        lit || (k + spin) % 2 ? [BULBS[0], hex("ffffff")] : [BULBS[1]],
        [0, 0],
      ),
    );
  part(b, (l) => {
    l.box(-0.8, -94, 0.6, -81, TIN[2]);
    l.fill(1, -94, 11, -87, (x, y) =>
      Math.abs(y + 90.5) < 3.6 - (x - 1) * 0.3 ? pick(COATS[0], 0.8 - (x - 1) / 22) : null,
    );
  });
  part(
    b,
    (l) => {
      for (const [x, y, r] of [
        [-13, -70, 6],
        [6, -78, 5],
        [18, -64, 5],
      ])
        l.ball([x, y], [r, r * 0.36], SNOWR, FROM);
    },
    null,
  );
}

/** A wooden horse galloping right, its feet at (0, 7): what the Carousel sends. */
export const woodhorse = (coat: number, legs: number) => (b: Layer) =>
  part(b, (l) => horse(l, [0, 0], 1.35, COATS[coat], legs));
