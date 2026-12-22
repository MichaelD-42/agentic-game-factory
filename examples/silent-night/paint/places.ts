import { type C, GOLD, INK, Layer, OUT, RED, SNOWR, hex, part, pick, ramp, shadow } from "./brush";
import { den } from "./den";
import { fair } from "./fair";
import { peaks } from "./peaks";
import { fir } from "./things";

export const PLACE: ((b: Layer) => void)[] = [
  (b) => {
    for (const [x, y, h] of [
      [18, 46, 40],
      [52, 45, 36],
      [34, 52, 50],
      [12, 64, 34],
      [60, 63, 38],
      [40, 70, 30],
    ] as const) {
      shadow(b, x, y, h * 0.3);
      fir(b, x, y, h, { far: false, snow: 0.5 });
    }
    part(b, (l) => {
      l.line([20, 69], [28, 67], 2.4, hex("5a3a24"));
      l.line([20, 67], [28, 69], 2.4, hex("7a4e34"));
      l.ball([24, 62], [3.4, 5], ramp("d9501c f58a2a fdc35a fff3b0"), [0, 0.6]);
    });
  },
  (b) => {
    const house = (x: number, y: number, w: number, c: C[]) =>
      part(b, (l) => {
        const h = w * 0.62;
        l.fill(x - w / 2, y - h, x + w / 2, y, (p, v) =>
          (v - y + 40) % 4 < 0.8 ? c[0] : pick(c, 0.75 - (p - x) / w / 1.6),
        );
        l.box(x + w * 0.2, y - h - w * 0.62, x + w * 0.34, y - h - 2, hex("8a3444"));
        l.fill(x - w * 0.66, y - h - w * 0.5, x + w * 0.66, y - h + 2, (p, v) => {
          const k = (v - (y - h - w * 0.5)) / (w * 0.5);
          return Math.abs(p - x) < w * 0.14 + k * w * 0.52
            ? pick(SNOWR, 0.95 - (p - x) / w / 1.3 - k * 0.15)
            : null;
        });
        for (const s of [-1, 1]) {
          l.box(x + s * w * 0.27 - 2.5, y - h * 0.75, x + s * w * 0.27 + 2, y - h * 0.35, hex("fde68a"));
          l.box(x + s * w * 0.27 - 0.5, y - h * 0.75, x + s * w * 0.27 - 0.2, y - h * 0.35, hex("7a4e34"));
        }
        l.box(x - 2, y - h * 0.55, x + 1.6, y, hex("3f2818"));
      });
    shadow(b, 22, 44, 16);
    house(22, 44, 25, RED);
    shadow(b, 54, 46, 14);
    house(54, 46, 22, ramp("5a4a24 8a7434 c0a048 e0c878"));
    shadow(b, 36, 68, 18);
    house(36, 68, 29, ramp("1a3d2a 2a5f3a 4a8f4e 7ab86a"));
    part(b, (l) => {
      l.box(62, 48, 63.4, 68, OUT);
      l.ball([62.8, 46], [3, 3.6], ramp("f59e42 fde68a fffbe0"), [0, 0]);
    });
  },
  den,
  (b) => {
    part(
      b,
      (l) => {
        l.ball([36, 52], [34, 15], ramp("5f9cc8 8cc4e4 b8e0f4 e4f6ff"), [-0.4, -0.7]);
        for (const [x, y] of [
          [14, 54],
          [30, 60],
          [48, 49],
          [40, 42],
        ])
          l.line([x, y], [x + 9, y - 4], 0.8, hex("f4fcff"));
        l.ball([22, 47], [4, 1.8], [hex("14315a"), hex("2c5a8c")]);
      },
      hex("3d5890"),
    );
    fir(b, 8, 40, 26, { far: false, snow: 0.5 });
    fir(b, 65, 40, 30, { far: false, snow: 0.5 });
    part(
      b,
      (l) => {
        l.fill(40, 40, 66, 56, (x, y) => {
          const h = Math.hypot((x - 53) / 12.5, (y - 56) / 14);
          return h > 1
            ? null
            : (Math.floor(y / 4) * 3 + x) % 7 < 0.9 || y % 4 < 0.8
              ? hex("a9bcd6")
              : pick(SNOWR, 0.95 - (x - 46) / 30);
        });
        l.ball([49, 55], [4, 5.5], ramp("8a3a18 f59e42 fde68a"), [0, 0.5]);
        l.box(44, 56.5, 66, 60, hex("8cc4e4"));
      },
      null,
    );
    part(b, (l) => {
      l.ball([27, 60], [4, 6], INK);
      l.ball([27, 61], [2.6, 4.6], SNOWR);
      l.ball([27, 53.5], [3, 3], INK);
      l.dot(25.6, 54, hex("f59e42"), 1.8);
    });
  },
  fair,
  (b) => {
    shadow(b, 36, 68, 32);
    const wall = ramp("6b3a20 8f5530 b57a44 d9a262");
    part(b, (l) => {
      l.fill(50, 8, 58, 34, (x, y) =>
        (y + 40) % 5 < 0.8 ? wall[0] : pick(ramp("6a2a2a 8f4038 b86050"), 0.7 - (x - 54) / 12),
      );
      l.box(49, 7, 59, 10, hex("fff8f0"));
      l.fill(10, 36, 62, 68, (x) => pick(wall, 0.75 - (x - 10) / 90));
      l.fill(4, 14, 68, 40, (x, y) => {
        const half = ((y - 14) / 26) * 32;
        if (Math.abs(x - 36) > half) return null;
        const scallop = (Math.round(x) + (Math.floor(y / 5) % 2) * 4) % 8 < 1 || Math.floor(y) % 5 === 0;
        return y > 36 + Math.sin(x * 1.1) * 1.6 || half - Math.abs(x - 36) < 3
          ? hex("fff8f0")
          : pick(ramp("7a2430 a83a42 d9606a f59a9a"), scallop ? 0.15 : 0.75 - (x - 4) / 110);
      });
    });
    ["f472b6", "7ab86a", "fde68a", "7fb8f0"].forEach((c, k) =>
      part(b, (l) => l.ball([16 + k * 13.4, 39], [2.6, 2.6], [hex(c), hex("ffffff")], [-0.6, -0.8])),
    );
    part(b, (l) => {
      l.fill(15, 46, 33, 60, (x, y) =>
        Math.abs(x - 24) < 0.7 ? hex("fff8f0") : pick(ramp("f59e42 fde68a fffbe0"), 0.9 - (y - 46) / 18),
      );
      l.fill(42, 46, 54, 68, (x, y) =>
        y < 51 && Math.hypot((x - 48) / 6.4, (y - 52) / 6) > 1
          ? null
          : pick(ramp("3f2014 5c3420 7a4a2c"), 0.8 - (x - 42) / 16),
      );
      l.dot(51, 58, hex("fde68a"), 1.6);
    });
    part(b, (l) => {
      l.ball([36, 25], [5.4, 4.4], ramp("8a5530 d9a262 f4d09a"), [-0.4, -0.7]);
      for (const s of [-1, 1]) l.ball([36 + s * 2.2, 25], [1.3, 1.3], [hex("7a2430")]);
    });
    for (const x of [7, 65])
      part(b, (l) =>
        l.fill(x - 1.4, 50, x + 1.4, 68, (_, y) => ((y + x) % 5 < 2.5 ? hex("c8423b") : hex("eef4f8"))),
      );
  },
  peaks,
  (b) => {
    shadow(b, 36, 66, 32);
    const BR = ramp("45181f 6a2a2a 8f4038 b86050");
    part(b, (l) => {
      for (const [x, t] of [
        [16, 14],
        [28, 20],
      ]) {
        l.fill(x - 3.5, t, x + 3.5, 44, (p, v) =>
          (v + 40) % 5 < 0.8 ? BR[0] : pick(BR, 0.7 - (p - x) / 10),
        );
        l.box(x - 4.5, t, x + 4.5, t + 2.4, hex("eef4f8"));
      }
      l.fill(8, 36, 66, 66, (x, y) =>
        Math.floor(y) % 5 === 0 || (x + (Math.floor(y / 5) % 2) * 4) % 8 < 0.8
          ? BR[0]
          : pick(BR, 0.8 - (x - 8) / 100),
      );
      for (let k = 0; k < 3; k++)
        l.fill(36 + k * 10, 26, 46 + k * 10, 37, (x, y) =>
          y > 36 - (x - 36 - k * 10) ? pick(SNOWR, 0.9 - k * 0.08) : null,
        );
      l.box(8, 35, 36, 37.5, hex("eef4f8"));
      for (let k = 0; k < 5; k++)
        l.fill(12 + k * 10, 43, 18 + k * 10, 50, (x, y) =>
          Math.abs(x - 15 - k * 10) < 0.5 ? OUT : pick(ramp("f59e42 fde68a fffbe0"), 0.9 - (y - 43) / 10),
        );
      l.fill(30, 54, 44, 66, (x) => (x % 3 < 0.8 ? OUT : hex("2a5f3a")));
    });
    part(b, (l) => {
      l.ball([57, 59], [6.5, 6.5], GOLD);
      l.ball([57, 59], [2.6, 2.6], [OUT, OUT]);
      for (let a = 0; a < 6.28; a += 0.785)
        l.ball([57 + Math.cos(a) * 7, 59 + Math.sin(a) * 7], [1.6, 1.6], GOLD);
    });
  },
  (b) => {
    shadow(b, 36, 68, 34);
    const IC = ramp("2c4a80 4a6fa8 7ba0d0 b0d0ec e4f4fd ffffff");
    part(b, (l) => {
      const tower = (x: number, w: number, t: number, f: number) => {
        l.fill(x - w, t, x + w, f, (p, v) =>
          (v - t) % 8 < 0.7 ? IC[1] : pick(IC, 0.72 - (p - x) / w / 2.4 - (v - t) / 260),
        );
        l.fill(x - w - 2, t - w * 2.6, x + w + 2, t + 1, (p, v) => {
          const k = (v - t + w * 2.6) / (w * 2.6);
          return Math.abs(p - x) < k * (w + 1.6) ? pick(IC, 0.95 - (p - x) / w / 2) : null;
        });
        l.fill(x - 1.4, t + 6, x + 1.4, t + 11, () => hex("fde68a"));
      };
      tower(36, 8, 24, 66);
      tower(20, 5.6, 34, 66);
      tower(52, 5.6, 34, 66);
      tower(8, 4.4, 45, 67);
      tower(64, 4.4, 45, 67);
      l.fill(8, 50, 64, 68, (x, y) =>
        y < 53 && Math.floor(x / 3) % 2
          ? null
          : pick(IC, 0.6 - (x - 8) / 160 + (Math.floor(y) % 6 === 0 ? -0.2 : 0)),
      );
      l.fill(30, 54, 42, 68, (x, y) =>
        Math.hypot((x - 36) / 6, (y - 60) / 6) < 1 || y > 60
          ? Math.floor(x) % 3 === 0
            ? IC[2]
            : hex("0f1c38")
          : null,
      );
    });
    part(b, (l) => {
      l.line([36, 3], [36, -4 + 8], 1, OUT);
      l.fill(36, 0, 45, 5, (x, y) => (Math.abs(y - 2.5) < 2.6 - (x - 36) / 4.5 ? hex("c8423b") : null));
    });
  },
];
