import { GOLD, type Layer, RED, SNOWR, WOOD, heart, hex, part, pick, ramp } from "./brush";
import { FROM } from "./faces";
import { whisk } from "./ginger";

// The hidden ornaments, one a night: a straw goat, a gingerbread heart, an owl's feather, an ice star, a humming top, a whisk, crossed skis, a tin drum, a golden crown.

type Paint = (l: Layer) => void;
const CRUST = ramp("8a5a24 c08a3c e8bc6a fbe2a0");
const FUR = ramp("5c3822 8a5a34 b07c4c d0a070");
const ICE = ramp("3d5890 6f8fc0 a8c0e0 f2f8fd");

const goat: Paint = (b) =>
  part(b, (l) => {
    for (const x of [-5, -2, 3, 6]) l.line([x, -6], [x, 0], 1.6, CRUST[1]);
    l.fill(-6, -10, 6, -5, (x, y) => pick(CRUST, 0.8 - (x + y + 16) / 24));
    l.line([-6, -9], [-8, -13], 2.4, CRUST[2]);
    l.ball([-8, -13], [3, 2], CRUST, FROM);
    for (let a = 0; a < 2.6; a += 0.1)
      l.dot(-4 + Math.cos(a) * 4 + 1, -14 - Math.sin(a) * 3.4, CRUST[3], 1.4);
    l.box(-6, -10, -5, -5, RED[2]);
    l.box(2, -10, 3, -5, RED[2]);
  });

const lebkuchen: Paint = (b) => {
  part(b, (l) =>
    l.fill(-9, -18, 9, 0, (x, y) => {
      const [u, v] = [x / 7, (-y - 8) / 6.6];
      return (u * u + v * v - 1) ** 3 - u * u * v ** 3 > 0 ? null : pick(FUR, 0.8 - (x - y - 8) / 34);
    }),
  );
  heart(b, -3, -11);
  for (const [x, y] of [
    [-6, -9],
    [6, -9],
    [0, -3],
  ])
    b.dot(x, y, hex("ffffff"));
};

const feather: Paint = (b) => {
  part(b, (l) => {
    for (let t = 0; t <= 1; t += 0.02) {
      const [x, y] = [-6 + 11 * t, -1 - 16 * t - Math.sin(t * Math.PI) * 1.6];
      const half = Math.sin(Math.min(1, t * 1.15) * Math.PI) ** 0.6 * 4.2;
      if (t > 0.16)
        for (const s of [-1, 1])
          l.line(
            [x, y],
            [x + s * half * 0.8, y - half * 0.2 + s * half * 0.55],
            1.2,
            Math.floor(t * 9) % 3 === 0 ? FUR[1] : FUR[s > 0 ? 3 : 2],
          );
    }
    l.line([-7, 0], [5, -17], 1.2, hex("fff4e0"));
  });
};

const iceStar: Paint = (b) =>
  part(b, (l) => {
    for (let k = 0; k < 6; k++) {
      const a = (k * Math.PI) / 3;
      l.line([0, -8], [Math.sin(a) * 7, -8 + Math.cos(a) * 7], 2, ICE[3]);
      for (const s of [-0.5, 0.5])
        l.line(
          [Math.sin(a) * 4, -8 + Math.cos(a) * 4],
          [Math.sin(a + s) * 7, -8 + Math.cos(a + s) * 7],
          1,
          ICE[2],
        );
    }
    l.ball([0, -8], [2, 2], ICE, FROM);
  });

const top: Paint = (b) => {
  part(b, (l) => {
    l.box(-1, -18, 0, -12, GOLD[2]);
    l.box(-3, -19, 2, -18, WOOD[3]);
  });
  part(b, (l) =>
    l.fill(-9, -14, 9, 0, (x, y) => {
      const half =
        y < -7 ? 8.4 * Math.sqrt(Math.max(0, 1 - ((y + 7) / 6.6) ** 2)) : 8.4 * (1 + ((y + 7) / 7.6) * -1);
      if (Math.abs(x) > half) return null;
      if (Math.abs(y + 7) < 1) return pick(GOLD, 0.85 - (x + 8) / 24);
      const swirl = Math.floor((x + y * 0.8 + 40) / 3.4) % 2;
      return pick(swirl ? RED : SNOWR, 0.85 - (x + 8) / 26);
    }),
  );
};

const skis: Paint = (b) => {
  for (const s of [-1, 1])
    part(b, (l) => {
      l.line([s * 7, 0], [s * -5, -16], 3, RED[s > 0 ? 2 : 3]);
      l.line([s * -5, -16], [s * -8, -17], 2, RED[3]);
      l.line([s * 5, -2.6], [s * 3, -5.4], 1, hex("fff4e0"));
    });
  part(b, (l) => {
    for (const s of [-1, 1]) l.ball([s * 3, -8], [2.6, 1.8], GOLD, FROM);
    l.ball([0, -8], [1.4, 1.4], GOLD, FROM);
  });
};

const drum: Paint = (b) => {
  part(b, (l) => {
    l.fill(-7, -9, 7, -1, (x) => pick(RED, 0.85 - (x + 7) / 20));
    for (const x of [-7, -2.4, 2.2]) {
      l.line([x, -8], [x + 2.3, -2], 1, GOLD[3]);
      l.line([x + 2.3, -2], [x + 4.6, -8], 1, GOLD[3]);
    }
    for (const y of [-10, -1]) l.fill(-8, y, 8, y + 1, (x) => pick(GOLD, 0.85 - (x + 8) / 24));
  });
  part(b, (l) => l.ball([0, -11], [7.6, 2], SNOWR, FROM));
  for (const s of [-1, 1]) b.line([s * 2, -12], [s * 7, -16], 1.4, WOOD[2]);
};

const crown: Paint = (b) => {
  part(b, (l) => {
    l.fill(-8, -12, 8, 0, (x, y) =>
      y < -4 && -y > 5 + Math.abs(((((x + 8) % 5.4) + 5.4) % 5.4) - 2.7) * -2.4 + 6.5
        ? null
        : pick(GOLD, 0.9 - (x + 8) / 26),
    );
    for (const x of [-5.3, 0, 5.3]) l.ball([x, -13], [1.4, 1.4], ramp("c8508e fbaad2"), FROM);
  });
  for (const [x, c] of [
    [-5, "d8404a"],
    [0, "3f8f5a"],
    [5, "d8404a"],
  ] as const)
    b.box(x - 1, -4, x, -3, hex(c));
};

export const TREASURES = [goat, lebkuchen, feather, iceStar, top, whisk, skis, drum, crown].map(
  (paint, k): [string, Paint] => [`treasure-${k}`, paint],
);
