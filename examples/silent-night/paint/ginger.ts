import { type At, GOLD, OUT, PINK, SNOWR, hex, part, pick, ramp } from "./brush";
import { FROM, PLANKS, type Paint } from "./tones";

// The gingerbread men, whole and in pieces, and what the bakery throws and rolls.

type Picture = [key: string, paint: Paint, scale?: number];
export const DOUGH = ramp("5c3420 8a5530 b57a44 d9a262 efc88c");
export const SUGAR = hex("fff8f0");
const ICINGS = ["c8423b", "5fb870", "5f9fe0"]; // a man's buttons and trim

/** A gingerbread man `u` times a small one's size: a grumpy one stomps, a calm one throws his arms up. */
const man =
  (u: number, icing: number, frame: number, calm: boolean): Paint =>
  (b) => {
    const dough = calm ? PINK : DOUGH;
    const trim = hex(ICINGS[icing]);
    const [hip, chest, head] = [-5 * u, -8.5 * u, -14 * u];
    const lift = (s: number) => ((frame === 1) === s > 0 ? 1.2 * u : 0);
    part(b, (l) => {
      for (const s of [-1, 1]) {
        l.line([s * 1.6 * u, hip], [s * 3 * u, -1.6 * u - lift(s)], 3.2 * u, dough[2]);
        const hand: At = calm
          ? [s * 6.4 * u, chest - (3 + lift(s) / u) * u]
          : [s * 6.6 * u, chest + (frame ? s : -s) * u];
        l.line([s * 2 * u, chest], hand, 2.8 * u, dough[s > 0 ? 3 : 2]);
      }
      l.ball([0, -7.4 * u], [3.8 * u, 4.4 * u], dough, FROM);
      l.ball([0, head], [5.2 * u, 4.8 * u], dough, FROM);
      for (const s of [-1, 1]) {
        l.box(s * 3 * u - 1.3 * u, -2.6 * u - lift(s), s * 3 * u + 1.3 * u, -2.6 * u - lift(s), SUGAR); // cuffs of icing
        const [x, y] = [s * 2 * u, head - 0.2 * u];
        if (calm) {
          l.box(x - 0.8 * u, y, x + 0.6 * u, y, OUT);
          l.dot(x - 1.2 * u, y + 1, OUT);
          l.dot(x + 1.1 * u, y + 1, OUT);
        } else {
          l.ball([x, y + 0.3 * u], [1.2 * u, 1.2 * u], [SUGAR]);
          l.dot(x, y, OUT, Math.max(1, 0.9 * u));
          l.line([x + s * 1.3 * u, y - 2 * u], [x - s * 0.9 * u, y - 1.1 * u], Math.max(1, 0.8 * u), OUT);
        }
      }
      if (calm) {
        l.box(-1.2 * u, head + 2.2 * u, 1.2 * u, head + 2.2 * u, SUGAR);
        for (const s of [-1, 1]) l.dot(s * 1.7 * u, head + 1.6 * u, SUGAR);
      } else
        for (let x = -1.8 * u; x <= 1.8 * u; x += 0.5)
          l.dot(x, head + 2.3 * u + (Math.round(x) % 2 ? 0.7 : 0), SUGAR);
      for (const y of [-9, -6.4]) l.dot(-0.5, y * u, trim, Math.max(1, 1.2 * u));
    });
    if (u > 1.4) {
      for (let x = -3.4; x <= 3.4; x += 0.4) b.dot(x * u, head - 3.2 * u + Math.sin(x * 2.4) * 0.8, SUGAR); // a curl of icing on his brow
      part(b, (l) => {
        for (const s of [-1, 1]) l.ball([s * 2.1 * u, -8.8 * u], [1.5 * u, u], [trim]);
        l.dot(-0.5, -9.1 * u, SUGAR, 1.4);
      }); // a bow tie
    }
  };

const both = (key: string, u: number): Picture[] =>
  [0, 1, 2].flatMap((k) =>
    [0, 1].flatMap((frame): Picture[] => [
      [`${key}-${k}-${frame}`, man(u, k, frame, false)],
      [`${key}-${k}-${frame}-calm`, man(u, k, frame, true)],
    ]),
  );
export const GINGERS: Picture[] = [...both("ginger", 1.75), ...both("biscuit", 0.95)];

/** A rolling pin lying across the way it rolls, `half` px to either side; its grain runs round with `turn`. */
const MID = -12; // its middle lies this far up: the sheet's canvas has little room below the feet
const pin =
  (half: number, r: number, turn: number): Paint =>
  (b) => {
    part(b, (l) =>
      l.fill(-1.6, MID - half - 5, 1.6, MID + half + 5, (x) =>
        pick(ramp("6a1a1e 9c2a2a c8423b f07a62"), 0.6 - x / 5),
      ),
    );
    part(b, (l) =>
      l.fill(-r, MID - half, r, MID + half, (x, y) => {
        const seam =
          Math.abs(((x + r + turn * ((2 * r) / 3)) % (2 * r)) - r) < 0.6 && Math.floor(-y / 3) % 3 > 0;
        const end = Math.abs(y - MID) > half - 1;
        return end || seam ? PLANKS[2] : pick(PLANKS, 0.95 - Math.abs(x + 1) / r / 1.8);
      }),
    );
  };

/** The card's: leaning, floured. */
const leans: Paint = (b) => {
  part(b, (l) => {
    l.line([-9, 8], [9, -8], 2.4, hex("c8423b"));
    l.line([-6, 5.4], [6, -5.4], 6.4, PLANKS[3]);
    l.line([-6, 4], [5, -6], 2, PLANKS[4]);
  });
  for (const [x, y] of [
    [-3, 4],
    [2, -1],
    [4, 0],
  ])
    b.dot(x, y, SNOWR[4], 1.4);
};

const lump: Paint = (b) => {
  const pale = ramp("a88050 d0a970 ecd09c fbeccb");
  part(b, (l) => {
    l.ball([0, 0], [7.5, 6.6], pale, FROM, { fuzz: 0.12 });
    l.ball([5, 4], [3, 2.6], pale, FROM);
    l.line([-3, -1], [1, 2], 1, pale[1]);
  });
};

/** Sticky dough on the floor, seen from above, a bubble or two in it. */
const puddle: Paint = (b) =>
  part(
    b,
    (l) => {
      const pale = ramp("8a6a48 b08c5e d0ae7c e6cc9e");
      l.fill(-21, -12, 21, 12, (x, y) => {
        const r =
          Math.hypot(x / 19, y / 9.5) +
          Math.sin(Math.atan2(y * 2, x) * 3 + 1) * 0.07 +
          Math.sin(Math.atan2(y * 2, x) * 7) * 0.03;
        return r > 1 ? null : r > 0.86 ? pale[0] : pick(pale, 0.72 - (x + y * 2) / 90);
      });
      for (const [x, y, r] of [
        [-8, -2, 2.2],
        [5, 3, 2.8],
        [9, -3, 1.6],
      ])
        l.ball([x, y], [r, r * 0.6], [pale[3], hex("fffaf0")]);
    },
    hex("5c4530"),
  );

export const DOUGHS: Picture[] = [
  ["pin", leans],
  ...[0, 1, 2].map((turn): Picture => [`pin-roll-${turn}`, pin(13, 4, turn)]),
  ["pin-boss", pin(12, 6, 1)],
  ["dough", lump],
  ["puddle", puddle],
];

/** The night's ornament: a golden whisk with a red bow. */
export const whisk: Paint = (b) =>
  part(b, (l) => {
    l.line([0, -6], [0, 0], 2, hex("c8423b"));
    for (const w of [1, 3.2, 5])
      for (let a = 0; a < Math.PI * 2; a += 0.06)
        l.dot(Math.cos(a) * w - 0.5, -12 + Math.sin(a) * 6, GOLD[w > 4 ? 2 : 3]);
    for (const s of [-1, 1]) l.ball([s * 2.6, -6], [2.2, 1.5], ramp("9c2a2a c8423b f07a62"), FROM);
  });
