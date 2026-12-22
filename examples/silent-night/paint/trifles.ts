import { GOLD, type Layer, OUT, RED, SNOWR, hex, heart, layer, part, pick, ramp, view } from "./brush";
import { FROM } from "./faces";
import { TREASURES } from "./treasures";

// The small things of the night and the hut, each standing on (0, 0) or centred on it: Santa's sleigh and sack, and what a grump, an elf or a child holds.

type Paint = (l: Layer) => void;
type Picture = [key: string, paint: Paint];
const CRUST = ramp("8a5a24 c08a3c e8bc6a fbe2a0");
const FUR = ramp("5c3822 8a5a34 b07c4c d0a070");
const SKIN = ramp("c88a62 eab48c fbd4b0");
const ICE = ramp("3d5890 6f8fc0 a8c0e0 f2f8fd");
const COAT = ramp("24506a 34789a 58a4c4");
const CUP = ramp("7a1a20 b02c34 d84a4c f08a80");
const WOOD = ramp("3f2618 6a4426 966540");

/** The sleigh facing left: a curled front, a red side with a gold trim, a high padded back and gold runners. */
const sleigh: Paint = (b) => {
  part(b, (l) => {
    l.line([-40, -2], [38, -2], 2.4, GOLD[2]);
    for (let a = 1.6; a < 4.4; a += 0.05) l.dot(-40 + Math.cos(a) * 7, -9 + Math.sin(a) * 7, GOLD[2], 2.4);
    for (const x of [-22, 4, 28]) l.line([x, -3], [x + 2, -11], 2, GOLD[1]);
  });
  part(b, (l) =>
    l.fill(28, -42, 42, -14, (x, y) =>
      Math.hypot((x - 35) / 7.4, Math.min(0, y + 34) / 8) > 1 ? null : pick(RED, 0.75 - (x - 28) / 26),
    ),
  );
  part(b, (l) => {
    l.fill(-38, -28, 40, -10, (x, y) => {
      const top = -27 + Math.sin(((x + 38) / 78) * Math.PI) * 7;
      const under = -10 - Math.max(0, -26 - x) * 0.7 - Math.max(0, x - 34) * 0.8;
      if (y < top || y > under) return null;
      return y < top + 2.4
        ? pick(GOLD, 0.85 - (x + 38) / 200)
        : pick(RED, 0.82 - (y - top) / 22 - (x + 38) / 260);
    });
  });
  part(b, (l) => {
    for (let a = 0; a < 5.2; a += 0.04)
      l.dot(-39 + Math.cos(a) * (6.4 - a * 0.7), -31 + Math.sin(a) * (6.4 - a * 0.7), GOLD[2], 2.6);
  });
  for (const x of [-14, 4, 22]) b.ball([x, -15], [2.6, 2.6], GOLD, FROM); // studs along its side
  part(b, (l) => l.fill(27, -43, 43, -39, (x) => pick(SNOWR, 0.95 - (x - 27) / 40)));
};

/** The same, its nose deep in the drifts it ploughed up. */
const wreck: Paint = (b) => {
  const flat = layer(sleigh);
  b.fill(-60, -70, 60, -2, (x) => {
    // nothing of it under the drifts' lower edge
    const c = flat.px[(view.dy + Math.round(x / 4.5) + 4) * view.w + view.dx];
    return c === undefined || c < 0 ? null : c;
  });
  part(b, (l) => {
    for (const [x, rx, ry] of [
      [-28, 21, 19],
      [-4, 18, 10],
      [26, 17, 6],
    ])
      l.fill(x - rx, -ry, x + rx, 0, (px, y) =>
        Math.hypot((px - x) / rx, y / ry) > 1 ? null : pick(SNOWR, 0.6 - (y / ry) * 0.4 - (px - x) / rx / 5),
      );
  });
};

const mug: Paint = (b) => {
  part(b, (l) => {
    for (let a = -1.5; a < 1.6; a += 0.1) l.dot(3 + Math.cos(a) * 2.6, 1 + Math.sin(a) * 2.6, CUP[1], 1.2);
    l.fill(-5, -3, 3, 5, (x) => pick(CUP, 0.8 - (x + 5) / 13));
    l.box(-4, -4, 2, -3, WOOD[0]);
  });
  b.box(-3, 0, -1, 1, CUP[3]);
};

/** A broken-off chunk of a cookie, unlike the round one, snow and glints. */
const crumb: Paint = (b) =>
  part(b, (l) => {
    l.fill(-4, -4, 4, 4, (x, y) =>
      Math.hypot(x, y * 1.15) > 3.3 + Math.sin(Math.atan2(y, x) * 5 + 1) * 0.6
        ? null
        : pick(CRUST, 0.85 - (x + y) / 14),
    );
    l.dot(1, 1, WOOD[1]);
  });

const card =
  (crossed: boolean): Paint =>
  (b) => {
    part(b, (l) => l.fill(-3, -5, 3, 5, (x) => pick(SNOWR, 0.95 - (x + 3) / 20)));
    if (!crossed) return b.ball([0, 0], [1.6, 2.4], RED, FROM);
    for (const s of [-1, 1]) b.line([-2 * s, -3], [2 * s, 3], 1, hex("c8303a"));
  };

const robin =
  (up: number): Paint =>
  (b) => {
    if (!up) for (const x of [-1, 2]) b.line([x, -3], [x, 0], 1, WOOD[1]);
    part(b, (l) => {
      l.line([-6, -8 - up], [-10, -10 - up * 2], 2, WOOD[1]);
      l.ball([-1, -7 - up], [5.4, 4.6], FUR, FROM);
      l.ball([2.6, -11 - up], [4, 3.8], FUR, FROM);
      l.ball([2.8, -7.5 - up], [3.2, 3.6], ramp("a83018 dc5028 f88850"), FROM);
      l.box(7, -11 - up, 8, -11 - up, GOLD[1]);
    });
    b.box(4, -12 - up, 4, -12 - up, OUT);
    b.line([-4, -8 - up], [0, up ? -13 - up : -6], 1.6, FUR[0]);
  };

/** Who lives in a delivered house, in a bobble hat, waving both arms or not. */
const child =
  (waves: boolean): Paint =>
  (b) => {
    for (const s of [-1, 1])
      part(b, (l) => {
        const y = waves ? -14 : -4;
        l.line([s * 5, -8], [s * 8, y], 2.4, COAT[1]);
        l.ball([s * 8.4, y], [1.6, 1.6], SKIN);
      });
    part(b, (l) => l.fill(-5, -10, 5, 0, (x) => pick(COAT, 0.8 - (x + 5) / 15)));
    part(b, (l) => {
      l.ball([0, -14], [5.6, 5], SKIN, FROM);
      l.fill(-6, -21, 6, -17, (x, y) =>
        Math.hypot(x / 6.6, (y + 16.5) / 5) > 1 ? null : pick(RED, 0.8 - (x + 6) / 16),
      );
      l.box(-6, -17, 6, -16, SNOWR[3]);
      l.ball([0, -22], [1.8, 1.8], SNOWR, FROM);
    });
    for (const x of [-2, 2]) b.box(x, -14, x, -13, OUT);
    b.box(-1, -11, 1, -11, hex("a83048"));
  };

const teddy: Paint = (b) => {
  for (const s of [-1, 1]) part(b, (l) => l.ball([s * 4, -13], [2, 2], FUR, FROM));
  part(b, (l) => {
    l.ball([0, -4], [5, 4.4], FUR, FROM);
    for (const s of [-1, 1]) l.ball([s * 4.4, -1.6], [2, 1.8], FUR, FROM);
  });
  part(b, (l) => l.ball([0, -10], [5, 4.4], FUR, FROM));
  b.ball([0, -8.6], [2, 1.5], CRUST.slice(2));
  for (const x of [-2, 2]) b.dot(x, -11, OUT);
  b.dot(0, -9, OUT);
  b.box(-2, -6, 2, -5, RED[2]);
};

/** The snowman he builds while he waits, `balls` balls and its head done so far. */
const tinySnowman =
  (balls: number): Paint =>
  (b) => {
    for (let k = 0; k <= Math.min(1, balls); k++)
      part(b, (l) => l.ball([0, -4 - k * 7], [5.6 - k * 1.4, 4.6 - k * 0.8], SNOWR, FROM));
    if (balls < 2) return;
    for (const x of [-2, 2]) b.dot(x, -13, OUT);
    b.box(0, -11, 3, -11, hex("f08030"));
    part(b, (l) => {
      l.box(-5, -16, 5, -15, RED[1]);
      l.fill(-3, -20, 3, -16, (x) => pick(RED, 0.8 - (x + 3) / 9));
    });
  };

const stocking: Paint = (b) =>
  part(b, (l) => {
    l.fill(-4, 0, 2, 9, (x) => pick(RED, 0.85 - (x + 4) / 12));
    l.ball([1.6, 9.4], [5, 2.8], RED, FROM);
    l.fill(-5, -3, 3, 0, (x) => pick(SNOWR, 0.95 - (x + 5) / 20));
  });

/** Fairy lights round a grump. */
const tangle: Paint = (b) => {
  const lamps = ["e8303a", "fde68a", "58a4ec", "f472b6", "5cc27a"];
  for (let r = 0; r < 3; r++)
    for (let x = -11; x <= 11; x++) {
      const y = Math.round(-6 + r * 6 + Math.sin(x / 3.2 + r) * 1.6 + x / 6);
      b.dot(x, y, hex("2a4a38"));
      if ((x + 11 + r * 2) % 5 === 0) b.box(x, y + 1, x + 1, y + 2, hex(lamps[(x + 11 + r) % 5]));
    }
};

/** Santa's lost sack, tied with a gold ribbon, a present looking out. */
const sack: Paint = (b) => {
  part(b, (l) => {
    l.box(2, -29, 11, -20, hex("4a9a5e"));
    l.box(6, -29, 7, -20, GOLD[3]);
  });
  part(b, (l) => {
    l.ball([0, -10], [15, 10.6], RED, FROM);
    l.fill(-9, -22, 9, -14, (x, y) =>
      Math.abs(x) > 5 + (y + 22) * 0.9 ? null : pick(RED, 0.75 - (x + 9) / 26),
    );
    l.ball([0, -24], [8.4, 3.4], RED, FROM);
  });
  part(b, (l) => l.fill(-6, -22, 6, -20, (x) => pick(GOLD, 0.9 - (x + 6) / 20)));
  heart(b, -4, -13);
};

const greatBell: Paint = (b) => {
  part(b, (l) => l.ball([0, -3], [3.6, 3.4], GOLD.slice(0, 3), FROM));
  part(b, (l) => {
    l.fill(-13, -26, 13, -5, (x, y) =>
      Math.abs(x) > 5.4 + ((y + 26) / 21) ** 1.7 * 6.6 ? null : pick(GOLD, 0.85 - (x + 12) / 30),
    );
    l.fill(-13, -7, 13, -4, (x) => pick(GOLD, 0.95 - (x + 13) / 32));
  });
  for (const s of [-1, 1]) part(b, (l) => l.ball([s * 4.6, -28], [4.4, 3], RED, FROM));
  part(b, (l) => l.ball([0, -28], [2, 2], RED, FROM));
};

/** The ice shield Lumi holds ready, over her head. */
const shield: Paint = (b) => {
  part(b, (l) =>
    l.fill(-6, -7, 6, 7, (x, y) =>
      Math.abs(x) > (y < 0 ? 5.6 : 5.6 * Math.sqrt(1 - (y / 7.4) ** 2))
        ? null
        : pick(ICE, 0.85 - (x + y + 6) / 26),
    ),
  );
  b.line([-3, 1], [2, -4], 1, hex("ffffff"));
};

export const TRIFLES: Picture[] = [
  ["sleigh", wreck],
  ["sleigh-flying", sleigh],
  ["mug", mug],
  ["crumb", crumb],
  ["card", card(false)],
  ["banish", card(true)],
  ["robin", robin(0)],
  ["robin-hop", robin(3)],
  ["child-0", child(false)],
  ["child-1", child(true)],
  ["teddy", teddy],
  ...[0, 1, 2].map((k): Picture => [`tiny-snowman-${k}`, tinySnowman(k)]),
  ...TREASURES,
  ["stocking", stocking],
  ["tangle", tangle],
  ["sack", sack],
  ["great-bell", greatBell],
  ["shield", shield],
];
