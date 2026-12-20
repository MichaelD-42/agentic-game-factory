import { Layer, OUT, SNOWR, WOOD, hex, part, pick, ramp, shadow } from "./brush";
import { gift } from "./things";

type Elf = { hair: string; coat: string; trim: string; tip: string };

const ELVES: [number, number, number, Elf][] = [
  [
    22,
    163,
    33,
    {
      hair: "8a9cc0 cfdded ffffff",
      coat: "4a6390 7f9ac4 b7c9e2 eef4f8",
      trim: "5f7cb0",
      tip: "a9bcd6 ffffff",
    },
  ],
  [
    47,
    161,
    33,
    {
      hair: "3f2414 6b3e26 9a6238",
      coat: "1a3d2a 2a5f3a 4a8f4e 7ab86a",
      trim: "fde68a",
      tip: "d9a066 fde68a",
    },
  ],
  [
    33,
    177,
    41,
    {
      hair: "b87f34 e8bf5a fdeaa0",
      coat: "6a1f20 a8302c d9524a f59a7a",
      trim: "eef4f8",
      tip: "a9bcd6 ffffff",
    },
  ],
  [
    64,
    175,
    40,
    {
      hair: "8f3418 d9692f f9a352",
      coat: "43285c 6f459a 9a6cc6 c9a0e8",
      trim: "fde68a",
      tip: "d9a066 fde68a",
    },
  ],
];

function elf(b: Layer, x: number, y: number, h: number, e: Elf) {
  shadow(b, x, y, h * 0.32);
  part(b, (l) => {
    const u = h / 40,
      coat = ramp(e.coat),
      skin = ramp("c27650 e8a77f f6c9a4 ffe2c4");
    for (const s of [-1, 1]) {
      l.ball([x + s * 5 * u, y - 1.8 * u], [4.4 * u, 2.8 * u], WOOD, [0.4, -0.6]);
      l.box(x + s * 5 * u - 2 * u, y - 6 * u, x + s * 5 * u + 1.5 * u, y - 4 * u, hex("eef4f8"));
    }
    l.fill(x - 12 * u, y - 18 * u, x + 12 * u, y - 4 * u, (p, v) => {
      const t = (v - y + 18 * u) / (14 * u),
        half = (5.5 + 5 * t) * u;
      if (Math.abs(p - x) > half) return null;
      if (t > 0.86) return hex(e.trim);
      if (Math.abs(p - x) < 0.6 && t > 0.3) return coat[0];
      return pick(coat, 0.5 + (p - x) / half / 2.6 - t * 0.15);
    });
    for (const s of [-1, 1]) {
      l.line(
        [x + s * 7 * u, y - 14.5 * u],
        [x + s * 10.5 * u, y - 8.5 * u],
        Math.max(2, 4 * u),
        coat[s > 0 ? 2 : 1],
      );
      l.ball([x + s * 11 * u, y - 6.6 * u], [2.5 * u, 2.5 * u], skin);
    }
    l.ball([x, y - 21.5 * u], [10 * u, 8.6 * u], ramp(e.hair), [0.5, -0.5]);
    for (const s of [-1, 1]) l.ball([x + s * 9.4 * u, y - 21 * u], [2.6 * u, 1.6 * u], skin, [0.4, -0.4]);
    l.ball([x, y - 20.8 * u], [7.6 * u, 6.6 * u], skin, [0.5, -0.3]);
    for (const s of [-1, 1]) {
      l.box(x + s * 3.3 * u - 0.6, y - 22.6 * u, x + s * 3.3 * u + 0.2, y - 20.4 * u, OUT);
      l.ball([x + s * 5.1 * u, y - 18.6 * u], [1.5 * u, u], ramp("e0796a f09a8a"));
    }
    for (let a = -2.4; a <= 2.4; a += 0.3)
      l.dot(x + a * u - 0.3, y - 16.8 * u - (a * a) / 5, hex("8f2a25"), 0.7);
    l.dot(x - 0.4, y - 19.6 * u, hex("d98c66"), 0.8);
    l.fill(x - 8 * u, y - 15.6 * u, x + 8 * u, y - 13.2 * u, (p) =>
      pick([coat[0], hex(e.trim), hex(e.trim)], 0.75 + (p - x) / (30 * u)),
    );
    l.fill(x - 14 * u, y - 46 * u, x + 10 * u, y - 24 * u, (p, v) => {
      const t = (v - y + 45 * u) / (20 * u);
      if (t < 0) return null;
      const c = x - 6.5 * u * Math.max(0, 1 - t) ** 1.8,
        half = 9.8 * u * Math.min(1, t) ** 0.95;
      if (Math.abs(p - c) > half) return null;
      return pick(
        ramp("1a3d2a 2a5f3a 3f8048 6aac5e 9acb82"),
        0.5 + (p - c) / (20 * u) - (Math.sin(t * 11 + (p - c) / 5) > 0.88 ? 0.25 : 0),
      );
    });
    l.fill(x - 10.5 * u, y - 27.4 * u, x + 10.5 * u, y - 24.2 * u, (p) =>
      pick(SNOWR, 0.6 + (p - x) / (30 * u)),
    );
    l.ball([x - 6.4 * u, y - 45 * u], [2.5 * u, 2.5 * u], ramp(e.tip));
  });
}

export const elves = (b: Layer) => {
  elf(b, ...ELVES[0]);
  elf(b, ...ELVES[1]);
  gift(b, [9, 176], [11, 9], "1f4a7a 3f78b8 8fbfe8", "fde68a");
  gift(b, [49.5, 178], [10, 7], "6a1f20 c8423b f59a7a", "eef4f8");
  elf(b, ...ELVES[2]);
  elf(b, ...ELVES[3]);
};
