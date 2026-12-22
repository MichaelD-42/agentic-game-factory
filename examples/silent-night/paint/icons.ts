import { GOLD, type Layer, OUT, RED, SNOWR, hex, heart, part, pick, ramp } from "./brush";
import { FROM } from "./faces";

// What the hut's notes and the gift cards show, about 18 px, each centred on (0, 0).

type Paint = (l: Layer) => void;
type Picture = [key: string, paint: Paint];
const CRUST = ramp("8a5a24 c08a3c e8bc6a fbe2a0");
const LEATHER = ramp("3a2014 5c3822 80543a a87a54");
const WOOL = ramp("7a1a20 b0303a d8505a f09a98");
const CUP = ramp("7a1a20 b02c34 d84a4c f08a80");

const mug: Paint = (b) => {
  part(b, (l) => {
    for (let a = -1.5; a < 1.6; a += 0.05) l.dot(5 + Math.cos(a) * 4, 2 + Math.sin(a) * 4, CUP[1], 2);
    l.fill(-8, -4, 5, 9, (x, y) => (y > 7 && (x < -7 || x > 4) ? null : pick(CUP, 0.75 - (x + 8) / 18)));
    l.ball([-1.5, -4], [6.6, 2.2], ramp("3f2014 6a3a22 8a5230"));
  });
  heart(b, -4.5, 0);
  for (const [x, y] of [
    [-4, -7],
    [1, -8],
  ])
    b.ball([x, y], [2, 1.6], SNOWR, FROM); // marshmallows
};

const crumb: Paint = (b) =>
  part(b, (l) => {
    l.fill(-9, -8, 9, 8, (x, y) => {
      const r = 7.4 + Math.sin(Math.atan2(y, x) * 5 + 1) * 1.1;
      return Math.hypot(x, y * 1.1) > r ? null : pick(CRUST, 0.72 - (x + y) / 26);
    });
    for (const [x, y] of [
      [-3, -2],
      [3, -3],
      [1, 3],
      [-4, 3],
    ])
      l.ball([x, y], [1.3, 1.1], LEATHER);
  });

const boots: Paint = (b) => {
  for (const x of [-5, 3])
    part(b, (l) => {
      l.fill(x - 3, -6, x + 3, 7, (p, y) => pick(LEATHER, 0.8 - (p - x) / 8 - y / 40));
      l.ball([x + 2.4, 5], [4.6, 3], LEATHER, FROM);
      l.box(x - 3, 7, x + 6.4, 9, hex("241410"));
      l.fill(x - 4, -9, x + 4, -5, (p) => pick(SNOWR, 0.85 - (p - x) / 12));
    });
};

/** Three cards fanned out, the front one with a star, or crossed out in red. */
const cards =
  (crossed: boolean): Paint =>
  (b) => {
    for (const [x, y, back] of [
      [-4, 0, 1],
      [4, 0, 1],
      [0, 1, 0],
    ])
      part(b, (l) => {
        l.fill(x - 5, y - 8, x + 5, y + 7, (p) =>
          back ? pick(RED, 0.5 - (p - x) / 20) : pick(SNOWR, 0.92 - (p - x) / 24),
        );
      });
    if (crossed) for (const s of [-1, 1]) b.line([-3 * s, -3], [3 * s, 4], 2, hex("c8303a"));
    else b.ball([0, 0.5], [3, 3], GOLD, FROM);
  };

const mitten: Paint = (b) => {
  part(b, (l) => {
    l.ball([-2, -4], [5.4, 5.4], WOOL, FROM);
    l.fill(-7, -4, 3.4, 5, (x, y) => pick(WOOL, 0.78 - (x + 7) / 16 - y / 40));
  });
  part(b, (l) => {
    l.ball([6.4, -2.4], [2.6, 2.8], WOOL, FROM); // the thumb stands off the hand, or it reads as a cap
    for (let k = 0; k < 6; k += 0.4) l.dot(6.4 - k * 0.6, -1 + k, WOOL[2], 4);
  });
  part(b, (l) => l.fill(-8, 5, 4.4, 9, (x) => pick(SNOWR, (Math.round(x) % 3 ? 0.9 : 0.6) - x / 40)));
  heart(b, -2, -3);
};

const scarf: Paint = (b) =>
  part(b, (l) => {
    const stripe = (k: number) => (((k % 6) + 6) % 6 < 3 ? ramp("16382a 2a6a42 4a9a5e") : SNOWR);
    l.fill(-9, -8, 9, -2, (x, y) =>
      Math.hypot(x / 9.4, (y + 5) / 3.4) > 1 ? null : pick(stripe(x), 0.75 - (y + 5) / 10),
    );
    l.fill(1, -4, 7, 8, (x, y) => pick(stripe(y), 0.8 - (x - 1) / 12));
    for (let x = 1; x < 7; x += 2) l.box(x, 8, x + 1, 10, hex("eef4f8"));
  });

const lantern: Paint = (b) => {
  part(b, (l) => {
    for (let a = Math.PI; a < 2 * Math.PI; a += 0.05)
      l.dot(Math.cos(a) * 3.6, -7 + Math.sin(a) * 3, OUT, 1.2);
    l.fill(-5, -7, 5, -4, (x) => pick(LEATHER, 0.8 - x / 14));
    l.fill(-6, 6, 6, 9, (x) => pick(LEATHER, 0.8 - x / 16));
    l.fill(-5, -4, 5, 6, (x, y) =>
      Math.abs(x) > 4 ? LEATHER[1] : pick(ramp("d9701c f59e42 fde68a fffbe0"), 1 - Math.hypot(x, y - 2) / 7),
    );
  });
};

const sock: Paint = (b) =>
  part(b, (l) => {
    l.fill(-5, -5, 2, 5, (x, y) => pick(y % 4 < 1.4 ? SNOWR : WOOL, 0.8 - (x + 5) / 12));
    l.ball([1.6, 5], [6.4, 3.6], WOOL, FROM);
    l.ball([5.6, 5.6], [2.4, 2.8], ramp("16382a 2a6a42 4a9a5e"), FROM);
    l.fill(-6, -9, 3, -5, (x) => pick(SNOWR, 0.9 - (x + 6) / 24));
  });

export const ICONS: Picture[] = [
  ["icon-mug", mug],
  ["icon-crumb", crumb],
  ["icon-boots", boots],
  ["icon-card", cards(false)],
  ["icon-banish", cards(true)],
  ["icon-mitten", mitten],
  ["icon-scarf", scarf],
  ["icon-lantern", lantern],
  ["icon-sock", sock],
];
