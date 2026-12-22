import { type C, type Layer, OUT, PINK, SNOWR, WOOD, hex, part, ramp } from "./brush";
import { FROM, type Paint } from "./tones";

// The Christmas market's own: the toffee apple, walking, wobbling and rolling, and the burnt almonds that come in swarms. Feet on y 0.

type Picture = [key: string, paint: Paint];

const TOFFEE = ramp("5a0c14 9c1a22 d83a34 f8786a ffd0c0");
const SUGARS = [
  "4a2416 7a4024 b06a3c dca070",
  "5a3a2a 94664a c89c78 ecd0b0",
  "38180e 5e2c1a 8e4c2e c08058",
].map(ramp);

/** Two eyes round (x, y), cross or smiling, `u` times an almond's. */
const eyes = (l: Layer, x: number, y: number, u: number, calm: boolean) => {
  for (const s of [-1, 1]) {
    const ex = x + s * 2.4 * u;
    if (calm) {
      for (const [dx, dy] of [
        [-1, 0.5],
        [0, -0.4],
        [1, 0.5],
      ])
        l.dot(ex + dx * u, y + dy * u, OUT, Math.max(1, 0.8 * u));
      continue;
    }
    l.ball([ex, y], [1.9 * u, 1.8 * u], [hex("fff6d6"), hex("ffffff")]);
    l.dot(ex - 0.5 * u, y - 0.2 * u, OUT, Math.max(1, 1.1 * u));
    l.line([ex + s * 2 * u, y - 2.7 * u], [ex - s * 1.4 * u, y - 1.3 * u], Math.max(1, u), OUT);
  }
  for (let k = -1.6; k <= 1.6; k += 0.4)
    l.dot(x + k * u, y + (calm ? 3.6 - k * k * 0.4 : 2.8 + k * k * 0.3) * u, OUT, Math.max(1, 0.8 * u));
};

const boots = (b: Layer, gap: number, frame: number, w: number) =>
  part(b, (l) => {
    for (const s of [-1, 1]) {
      const up = (frame === 1) === s > 0 ? 1.4 : 0;
      l.ball([s * gap, -1.2 - up], [w, w * 0.62], WOOD, FROM);
    }
  });

/** The apple's coat of toffee round (0, y), running down in drips, its stick at the turn `a`. */
const fruit = (b: Layer, y: number, a: number, tone: C[]) => {
  const [dx, dy] = [Math.sin(a), -Math.cos(a)];
  part(b, (l) => l.line([dx * 9, y + dy * 9], [dx * 18, y + dy * 18], 2.6, WOOD[3]));
  part(b, (l) => {
    l.ball([0, y], [10.4, 9.8], tone, FROM);
    for (const [u, long] of [
      [-0.62, 0.5],
      [-0.2, 0.8],
      [0.25, 0.55],
      [0.66, 0.75],
    ]) {
      const turn = a + Math.PI + u;
      l.ball([Math.sin(turn) * 7.4, y - Math.cos(turn) * 7.2], [1.6, 1.5 + long], [tone[1]]);
    }
    l.ball([4 + dx, y - 4.6 + dy], [2.6, 1.8], [tone[4], hex("ffffff")]);
    l.ball([dx * 8.4, y + dy * 8], [3, 2.2], SNOWR, FROM); // sugar where the stick goes in
  });
};

const apple =
  (frame: number, { calm = false, lean = 0 } = {}): Paint =>
  (b) => {
    boots(b, 4.4, frame, 3);
    const y = -12 - frame * 0.8;
    fruit(b, y, lean, calm ? PINK : TOFFEE);
    eyes(b, 0, y - 0.6, 1.5, calm);
  };

/** It rolls, its face going round with it. */
const rolling =
  (quarter: number): Paint =>
  (b) => {
    const a = (quarter * Math.PI) / 2;
    fruit(b, -10, a, TOFFEE);
    if (quarter === 0) eyes(b, 0, -10.6, 1.5, false);
    else if (quarter !== 2) eyes(b, quarter === 1 ? 4 : -4, -8, 1.1, false);
  };

/** A sugared almond, pointed at its top and rough all over. */
const almond =
  (sugar: C[], frame: number, calm: boolean): Paint =>
  (b) => {
    boots(b, 2.2, frame, 1.7);
    const y = -6.6 - frame * 0.6;
    const tone = calm ? PINK : sugar;
    part(b, (l) => {
      l.ball([0, y], [4.8, 5], tone, FROM, { fuzz: 0.16 });
      l.ball([0.6, y - 4], [2.4, 3.4], tone, FROM, { fuzz: 0.14 });
      for (const [x, v] of [
        [-3, 2],
        [3.2, 1.4],
        [2.4, -4.6],
        [-1.6, -3.6],
      ])
        l.dot(x, y + v, tone[3]);
    });
    eyes(b, 0, y - 0.4, 0.95, calm);
  };

export const TREATS: Picture[] = [
  ...[0, 1].flatMap((frame): Picture[] => [
    [`apple-${frame}`, apple(frame)],
    [`apple-${frame}-calm`, apple(frame, { calm: true })],
    [`apple-wobble-${frame}`, apple(0, { lean: frame ? 0.45 : -0.45 })],
  ]),
  ...[0, 1, 2, 3].map((quarter): Picture => [`apple-roll-${quarter}`, rolling(quarter)]),
  ...SUGARS.flatMap((sugar, k) =>
    [0, 1].flatMap((frame): Picture[] => [
      [`almond-${k}-${frame}`, almond(sugar, frame, false)],
      [`almond-${k}-${frame}-calm`, almond(sugar, frame, true)],
    ]),
  ),
];
