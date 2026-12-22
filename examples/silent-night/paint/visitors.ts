import { type C, GOLD, INK, type Layer, OUT, PINK, SNOWR, WOOD, hex, part, pick, ramp } from "./brush";
import { BEAK, BLUE, FACE, GREEN, RED, eye } from "./features";
import { jack } from "./jester";
import { FROM, type Paint } from "./tones";

// Who visits a night and is no grump: the smoking man, the geese, the toy train and the jack-in-the-box. All face right, feet on y 0.

type Picture = [key: string, paint: Paint];
const DOWN = ramp("7a6a5c a8937c d0bda0 ece0c8");
const BLUSH = hex("ff5f9e");

/** A wooden smoking man with his pipe: `mouth` open as he puffs. */
const smoker =
  (frame: number, calm: boolean, puffs = false): Paint =>
  (b) => {
    const coat = calm ? PINK : GREEN;
    part(b, (l) => {
      l.fill(-8, -2, 8, 0, (x) => pick(WOOD, 0.8 + x / 30)); // the little stand he is turned on
      for (const s of [-1, 1]) l.box(s * 3 - 2, -4, s * 3 + 1, -3, INK[2]);
      l.fill(-8, -15, 8, -4, (x, y) =>
        Math.abs(x) < 5 + (y + 15) * 0.25 ? pick(coat, 0.62 + x / 16) : null,
      );
      l.box(-7, -7, 7, -6, WOOD[0]);
      l.box(-1, -7, 1, -6, GOLD[2]);
    });
    part(b, (l) => {
      l.ball([0, -19], [5.6, 5], FACE, FROM);
      l.fill(-6, -18, 6, -11, (x, y) =>
        Math.hypot(x / 6, (y + 17.5) / 6) < 1 && y > -17.5 ? SNOWR[x > 1 ? 3 : 2] : null,
      ); // beard
      eye(l, -4, -20, calm);
      eye(l, 2, -20, calm, -1);
      if (puffs) l.ball([0, -15.5], [2, 1.8], [hex("7a1f2a"), hex("5a1420")]);
      else l.box(-1, -16, 1, -16, hex("8f2a25"));
      if (calm) for (const x of [-6, 5]) l.box(x, -18, x + 1, -18, BLUSH);
    });
    part(b, (l) => {
      l.fill(-6, -24, 6, -23, () => coat[0]);
      l.fill(-4, -30, 4, -25, (x) => pick(coat, 0.55 + x / 12));
      l.box(-4, -26, 4, -25, hex("c8423b"));
      l.line([4, -27], [6, -31], 1.4, SNOWR[4]);
    });
    const hand = calm ? -20 - frame * 2 : -12 - frame;
    part(b, (l) => l.ball([-8, hand], [2.2, 2.4], coat, FROM));
    part(b, (l) => {
      l.line([2, -15], [8, -12], 1, WOOD[2]);
      l.fill(7, -14, 10, -10, (x) => pick(WOOD, 0.9 - (x - 7) / 8));
      l.box(8, -14, 9, -14, hex("f08a5c"));
      l.ball([8, -9 - (calm ? 0 : frame)], [2.2, 2], coat, FROM);
    });
  };

/** A goose's beak, the cross mother's open every other step, and its eye. */
function beaked(l: Layer, [hx, hy]: number[], mother: boolean, calm: boolean, frame: number) {
  const open = mother && !calm && frame === 1;
  l.line([hx + 4, hy], [hx + (mother ? 8 : 6), hy - (open ? 1 : 0)], mother ? 2 : 1, BEAK[2]);
  if (open) l.line([hx + 4, hy + 2], [hx + 7, hy + 3], 1, BEAK[0]);
  if (mother || calm) eye(l, hx, hy, calm);
  else l.box(hx, hy - 1, hx + 1, hy, OUT); // they only follow her
}

/** A goose waddling, `u` times a gosling's size; the mother wears a scarf. */
const goose =
  (u: number, down: C[], frame: number, calm: boolean): Paint =>
  (b) => {
    const fur = calm ? PINK : down;
    const mother = u > 1;
    const neck = mother ? -9 : -3.4;
    part(b, (l) => {
      for (const s of [0, 1]) {
        const x = (s ? 2 : -2) * u;
        const y = (frame === 1) === (s === 1) ? -1 : 0;
        l.line([x, -4 * u], [x, y - 1], 1, BEAK[1]);
        l.box(x, y, x + 2, y, BEAK[1]);
      }
    });
    part(b, (l) => {
      l.line([-6 * u, -8 * u], [-9 * u, -10.5 * u], 2 * u, fur[2]); // tail
      l.ball([-1 * u, -7 * u], [6.6 * u, 4.6 * u], fur, FROM);
      const [hx, hy] = [6 * u, -10 * u + neck + (frame ? 1 : 0)];
      l.line([4 * u, -8 * u], [hx, hy], mother ? 4 : 3, fur[2]);
      l.ball([hx, hy], [mother ? 4.4 : 3.4, mother ? 3.8 : 3.2], fur, FROM);
      beaked(l, [hx, hy], mother, calm, frame);
      if (calm) l.box(hx - 1, hy + 2, hx, hy + 2, BLUSH);
      l.ball([-2 * u, -7.5 * u], [4 * u, 2.6 * u], [fur[0], fur[1], fur[2]], FROM); // wing
    });
    if (mother)
      part(b, (l) => {
        l.box(4, -17, 10, -15, hex("c8423b"));
        l.box(3, -15, 5, -10 - frame, hex("a8302c"));
        l.box(3, -11 - frame, 5, -11 - frame, hex("eef4f8"));
      });
  };

const wheel = (l: Layer, x: number, r: number, frame: number) => {
  l.ball([x, -r], [r, r], RED, FROM);
  l.dot(x - 0.5, -r - 0.5, GOLD[3], 1.4);
  if (frame) l.line([x - r + 1, -r], [x + r - 1, -r], 1, GOLD[2]);
  else l.line([x, -2 * r + 1], [x, -1], 1, GOLD[2]);
};

/** The engine, a cross face on its boiler. */
const engine =
  (frame: number, calm: boolean): Paint =>
  (b) => {
    const [body, cab] = calm ? [PINK, PINK] : [GREEN, RED];
    part(b, (l) => {
      l.fill(-13, -24, -4, -5, (x) => pick(cab, 0.6 + x / 30));
      l.box(-11, -21, -6, -15, hex("fde68a"));
      l.box(-15, -26, -2, -25, INK[2]);
      l.fill(-4, -17, 12, -5, (x, y) => pick(body, 0.75 - (y + 17) / 22 + x / 60));
      for (const x of [-1, 4]) l.box(x, -17, x, -5, GOLD[2]);
      l.fill(6, -25, 10, -17, (x, y) => (Math.abs(x - 8) < 1.6 - (y + 17) * 0.14 ? INK[3] : null)); // funnel
      l.box(5, -26, 11, -25, GOLD[2]);
      l.ball([1, -18.5], [2, 1.8], GOLD, FROM);
      l.ball([12, -11], [5, 5.6], FACE, FROM);
      eye(l, 9, -12, calm);
      eye(l, 14, -12, calm, -1);
      if (calm) l.box(11, -8, 14, -8, OUT);
      else
        for (const [x, y] of [
          [10, -7],
          [11, -8],
          [12, -8],
          [13, -8],
          [14, -7],
        ])
          l.dot(x, y, OUT);
      l.line([12, -3], [17, -1], 2, GOLD[1]); // cow catcher
    });
    part(b, (l) => {
      wheel(l, -9, 4, frame);
      wheel(l, 1, 3, frame);
      wheel(l, 8, 3, frame);
    });
  };

const LOADS: Paint[] = [
  (l) => {
    for (const [x, y, r] of [
      [-5, -13, 3.4],
      [2, -14, 3.8],
      [7, -12, 2.8],
    ] as const)
      l.ball([x, y], [r, r], x < 0 ? BLUE : x < 5 ? RED : GREEN, FROM);
  }, // baubles
  (l) => {
    for (let k = 0; k < 4; k++)
      l.fill(-8 + k * 2, -13 - k * 4, 8 - k * 2, -10 - k * 4, (x) => pick(GREEN, 0.6 + x / 24));
    l.dot(-1, -28, GOLD[3], 2);
  }, // a little fir
  (l) => {
    l.ball([0, -15], [5, 4.6], ramp("634a34 8a6c4c b59468 d9bc8c"), FROM);
    for (const s of [-1, 1]) l.ball([s * 4, -19], [1.8, 1.8], [hex("8a6c4c")]);
    l.ball([0, -13.5], [2.2, 1.6], [hex("ecd8b4")]);
    for (const x of [-3, 2]) l.box(x, -16, x, -15, OUT);
    l.dot(-0.5, -14.5, OUT);
  }, // a teddy bear
];

const wagon =
  (load: number, frame: number, calm: boolean): Paint =>
  (b) => {
    const body = calm ? PINK : [BLUE, RED, GREEN][load];
    part(b, LOADS[load]);
    part(b, (l) => {
      l.fill(-10, -11, 10, -5, (x) => pick(body, 0.65 + x / 40));
      l.box(-10, -11, 10, -11, GOLD[2]);
      l.box(10, -6, 13, -5, INK[2]);
    });
    part(b, (l) => {
      wheel(l, -6, 3, frame);
      wheel(l, 6, 3, frame);
    });
  };

/** One of the smoking man's rings of smoke, `r` px wide to a side. */
const ring =
  (r: number): Paint =>
  (b) =>
    b.fill(-r - 2, -r, r + 2, r, (x, y) => {
      const h = Math.hypot(x / r, y / (r * 0.6));
      const edge = 1 + 0.08 * Math.sin(Math.atan2(y, x) * 7);
      if (h > edge || h < 0.42) return null;
      return pick(ramp("6f7f9e 93a5c4 c2cfe2 eef4f8"), 0.95 - Math.abs(h - 0.72) * 1.6 - y / (r * 3));
    });

const rails: Paint = (b) => {
  for (let x = -14; x <= 14; x += 7) b.box(x, -4, x + 2, 3, WOOD[2]);
  for (const y of [-3, 2]) {
    b.box(-16, y, 15, y, hex("d9524a"));
    b.box(-16, y + 1, 15, y + 1, hex("70262c"));
  }
};

const frames = (key: string, look: (frame: number, calm: boolean) => Paint) =>
  [0, 1].flatMap((frame): Picture[] => [
    [`${key}-${frame}`, look(frame, false)],
    [`${key}-${frame}-calm`, look(frame, true)],
  ]);

export const VISITORS: Picture[] = [
  ...frames("smoker", (frame, calm) => smoker(frame, calm)),
  ["smoker-2", smoker(0, false, true)],
  ...frames("goose", (frame, calm) => goose(1.25, SNOWR, frame, calm)),
  ...frames("gosling", (frame, calm) => goose(0.62, DOWN, frame, calm)),
  ...frames("engine", engine),
  ...[0, 1, 2].flatMap((load) => frames(`wagon-${load}`, (frame, calm) => wagon(load, frame, calm))),
  ["jester-0", jack(0, false)],
  ["jester-1", jack(-2, false)],
  ["jester-2", jack(2, false)],
  ["jester-3", jack(0, true)],
  ["jester-0-calm", jack(0, true, true, 0)],
  ["jester-1-calm", jack(0, true, true, 1)],
];
export const TRAILS: Picture[] = [
  ["rails", rails],
  ...[9, 13, 17].map((r, k): Picture => [`smoke-ring-${k}`, ring(r)]),
];
