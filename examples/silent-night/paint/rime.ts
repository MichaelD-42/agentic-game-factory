import { blush, marks, nose } from "./beasts";
import { type At, type C, type Layer, RED, SNOWR, part, pick, ramp } from "./brush";
import { FROM, type Stance, coloured, feet, glare, lit, maw } from "./faces";

// The Frost Grump, night 3's boss, his feet on y 0.

const RIME = ramp("5f7cb0 93abd0 b7cde6 dfeaf6 ffffff");
const ICE = ramp("3f78b8 6fb0e4 a6dcf8 dcf6ff ffffff");
const WOOL = ramp("16224a 22346c 34509a 5a7cc8");
const MITTEN = ramp("6a1a1e 9c2a2a c8423b f07a62");

/** A pointed lock or crystal from `base`, `w` px thick there, to its tip: one side lit, the other in shade. */
const spike = (l: Layer, [bx, by]: At, [tx, ty]: At, w: number, tone: C[]) => {
  const long = Math.hypot(tx - bx, ty - by);
  const [ux, uy] = [(tx - bx) / long, (ty - by) / long];
  const [x0, x1] = [Math.min(bx, tx) - w, Math.max(bx, tx) + w];
  l.fill(x0, Math.min(by, ty) - w, x1, Math.max(by, ty) + w, (x, y) => {
    const along = (x - bx) * ux + (y - by) * uy;
    const aside = (y - by) * ux - (x - bx) * uy;
    if (along < 0 || Math.abs(aside) > (w / 2) * (1 - along / long)) return null;
    return pick(tone, (aside * (ux + 0.3) < 0 ? 0.78 : 0.34) + (along / long) * 0.2);
  });
};

/** Ice grows out of his shoulders. */
const crystals = (b: Layer) => {
  for (const s of [-1, 1])
    for (const [x, y, tx, ty, w] of [
      [15, -25, 37, -30, 9],
      [14, -29, 36, -48, 11],
      [12, -34, 27, -60, 10],
    ])
      part(b, (l) => spike(l, [s * x, y], [s * tx, ty], w, ICE));
};

/** A shaggy arm from the shoulder to a mitten with a knitted cuff. */
const arm = (l: Layer, from: At, to: At, fur: C[]) => {
  const at = (k: number): At => [from[0] + (to[0] - from[0]) * k, from[1] + (to[1] - from[1]) * k];
  for (const k of [0, 0.25, 0.5, 0.72]) l.ball(at(k), [6.6 - k, 6.6 - k], fur, FROM, { fuzz: 0.22 });
  l.ball(at(0.84), [4.8, 4.2], SNOWR, FROM);
  l.ball(to, [5.2, 5], MITTEN, FROM);
  l.ball([to[0] - Math.sign(to[0]) * 4, to[1] - 2.4], [2.2, 2.4], MITTEN, FROM); // its thumb
};

/** One stripe of knitting: red and white by turns, each stitch a little v. */
const knit = (across: number, down: number, light: number) =>
  pick(
    Math.floor((across + 80) / 5) % 2 ? RED : SNOWR,
    light - ((across + down + 80) % 2.5 < 0.8 ? 0.22 : 0),
  );

/** A thick scarf wound round his neck, its fringed end over his belly. */
const scarf = (b: Layer) => {
  part(b, (l) => {
    l.fill(4, -27, 15, -7, (x, y) => {
      const lean = 9.5 + (y + 27) * 0.07;
      if (Math.abs(x - lean) > 4.4) return null;
      if (y > -10.5) return Math.floor(x + 80) % 2 ? RED[2] : null;
      return knit(y * 1.1, x, 0.72 + (x - lean) / 18);
    });
  });
  for (const [y, r] of [
    [-24, 18.5],
    [-28.5, 19.5],
  ])
    part(b, (l) =>
      l.fill(-r, y - 5, r, y + 6, (x, v) => {
        const h = (v - y - (1 - (x / r) ** 2) * 2.6) / 3.4;
        if (Math.abs(h) > Math.sqrt(Math.max(0, 1 - (x / r) ** 4))) return null;
        return knit(x + v * 0.5, v, 0.7 - h * 0.25 + x / 90);
      }),
    );
};

/** A night-blue cap with a row of white stars, its rim and bobble thick with snow. */
const cap = (b: Layer) => {
  part(b, (l) =>
    l.fill(-17, -71, 17, -55, (x, y) => {
      if (Math.hypot(x / 16, (y + 55) / 15) > 1) return null;
      const u = ((x + 44) % 8) - 4;
      const star = Math.abs(u) + Math.abs(y + 62.5) < 2.4 || (Math.abs(u) < 0.6 && Math.abs(y + 62.5) < 3);
      return star ? SNOWR[3] : lit(WOOL, x, 17);
    }),
  );
  part(b, (l) => {
    for (let k = -3; k <= 3; k++)
      l.ball([k * 5.6, -56 + Math.abs(k) * 0.6], [4, 3.4], SNOWR, FROM, { fuzz: 0.16 });
  });
  part(b, (l) => l.ball([0, -72], [5.2, 4.8], SNOWR, FROM, { fuzz: 0.24 }));
};

/** `ball`: a snowball held before his belly, or heaved overhead. */
export function frostGrump(
  b: Layer,
  { face = "grumpy", legs = 0, ball }: Stance & { ball?: "chest" | "up" },
) {
  const fur = coloured(face, RIME);
  const hands = ball === "up" ? [22, -65] : ball === "chest" ? [10, -15] : [25, -12];
  const arms = () => {
    for (const s of [-1, 1]) part(b, (l) => arm(l, [s * 18, -28], [s * hands[0], hands[1]], fur));
  };
  const lump = (x: number, y: number) =>
    part(b, (l) => l.ball([x, y], [10, 9.4], SNOWR, FROM, { fuzz: 0.05 }));
  crystals(b);
  feet(b, 9, fur, legs, [7.4, 7]);
  if (ball !== "chest") arms();
  part(b, (l) => {
    for (let k = -4; k <= 4; k++) spike(l, [k * 4.4, -9], [k * 5.2, -1 - Math.abs(k) * 1.3], 7, fur); // his shaggy hem
    l.ball([0, -20], [22, 16], fur, FROM, { fuzz: 0.12 });
    marks(l, [0, -17], [20, 14], fur);
  });
  scarf(b);
  if (ball === "chest") {
    lump(0, -14);
    arms();
  }
  part(b, (l) => {
    for (const s of [-1, 1])
      for (const [y, tx, ty] of [
        [-46, 26, -45],
        [-41, 28, -37],
        [-36, 24, -30],
      ])
        spike(l, [s * 15, y], [s * tx, ty], 9, fur); // tufts at his cheeks
    l.ball([0, -42], [20.5, 14.5], fur, FROM, { fuzz: 0.1 });
    marks(l, [0, -42], [20, 14], fur);
    glare(l, [0, -43.5], { gap: 8, r: 4, face, iris: ramp("2c70b8 50b0f0 b0e8ff ffffff") });
    nose(l, -38, face === "calm" ? fur : ramp("3d6aa8 5f9ad8 94c8f4 e0f4ff"));
    maw(l, [0, -32.5], 8.5, face);
    if (face === "calm") blush(l, 14, -38);
  });
  cap(b);
  if (ball === "up") lump(0, -83);
}
