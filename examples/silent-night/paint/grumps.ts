import { type At, INK, Layer, OUT, RED, SNOWR, hex, part, pick, ramp, rnd } from "./brush";

export const eyes = (
  l: Layer,
  [x, y]: At,
  gap: number,
  r: number,
  { look = 1, iris = "d9692f f59e42 fdd36a fff3b0" } = {},
) => {
  for (const s of [-1, 1]) {
    const ex = x + s * gap;
    l.ball([ex, y], [r + 1.4, r + 1], [OUT, OUT]);
    l.fill(ex - r, y - r, ex + r, y + r, (p, v) => {
      const d = Math.hypot((p - ex) / r, (v - y) / (r * 0.88));
      return d < 1 ? pick(ramp(iris), 1.15 - d) : null;
    });
    l.ball([ex + look * r * 0.35, y + r * 0.15], [r * 0.28, r * 0.45], [OUT, OUT]);
    l.dot(ex + look * r * 0.35 - 1, y - r * 0.3, hex("ffffff"), 1.4);
    for (let k = -0.5; k < r * 2.3; k += 0.4) {
      const v = y - r * 0.55 - k * 0.42;
      l.line([x + s * (gap - r * 1.05 + k), v - 4], [x + s * (gap - r * 1.05 + k), v], 1, OUT);
    }
  }
};

const tufts = (l: Layer, [x, y]: At, [rx, ry]: At, n: number, [up, down]: [string, string]) => {
  for (let i = 0; i < n; i++) {
    const a = rnd() * 6.28,
      r = Math.sqrt(rnd()) * 0.86,
      p = x + Math.cos(a) * r * rx,
      v = y + Math.sin(a) * r * ry,
      c = hex(p - x + v - y < -8 ? up : down);
    l.line([p, v], [p + 1, v + 2.4], 0.8, c);
    l.line([p + 2, v], [p + 1, v + 2.4], 0.8, c);
  }
};

function grump(b: Layer, fur: string, up: string, down: string, iris: string) {
  const X = 65;
  part(b, (l) => {
    const K = ramp(fur);
    l.ball([X, 64], [38, 34], K, [-0.6, -0.8], { fuzz: 0.08, rim: hex("c9c08a"), side: 1 });
    tufts(l, [X, 64], [36, 32], 90, [up, down]);
    eyes(l, [X, 56], 15, 8.5, { look: -0.4, iris: iris });
    l.ball([X, 67], [5.6, 4.2], K, [-0.4, -0.9]);
    for (const s of [-1, 1]) l.dot(X + s * 2.4 - 0.5, 69, OUT, 1.2);
    for (let a = -15; a <= 15; a += 0.4)
      l.line([X + a, 77 + (a * a) / 34], [X + a, 79 + (a * a) / 34], 1.6, OUT);
    for (const s of [-1, 1])
      l.fill(X + s * 9 - 2.4, 70, X + s * 9 + 2.4, 79, (x, y) =>
        Math.abs(x - X - s * 9) < (y - 70) * 0.3 ? hex("f4efd8") : null,
      );
  });
}

export function choirmaster(b: Layer) {
  const X = 65;
  part(b, (l) =>
    l.fill(20, 92, 110, 118, (x, y) => {
      const u = Math.abs(x - X);
      return u > 43 || y < 92 + Math.max(0, u - 26) * 0.4
        ? null
        : pick(INK, 0.8 - (x - X) / 100 - (y - 92) / 60);
    }),
  );
  grump(b, "1c2825 2c3a30 44583f 5d7a56 84a072 b0c894", "a5c09a", "2c3a30", "8a9c3a c9d95a f2f7a0 ffffe0");
  part(b, (l) =>
    l.fill(X - 8, 99, X + 8, 118, (x, y) =>
      Math.abs(x - X) < 8 - (y - 99) * 0.1 ? pick(SNOWR, 0.8 - (x - X) / 30) : null,
    ),
  );
  for (const y of [105, 113]) b.ball([X, y], [1.6, 1.6], [OUT, OUT]);
  part(b, (l) => {
    for (let k = -34; k <= 34; k += 0.4) {
      const y = 93 + Math.cos(k / 24) * 4;
      l.line(
        [X + k, y - 4],
        [X + k, y + 4],
        1,
        (k + 400) % 9 < 4.5 ? pick(RED, 0.75 - k / 110) : pick(SNOWR, 0.8 - k / 110),
      );
    }
  });
  part(b, (l) => {
    l.fill(X - 22, 2, X + 22, 32, (x, y) => {
      const u = (x - X) / (20 + Math.abs(y - 18) * 0.12);
      return Math.abs(u) > 1
        ? null
        : y > 23 && y < 30
          ? pick(RED, 0.8 - u * 0.5)
          : pick(INK, 0.8 - u * 0.5 + (Math.abs(u + 0.5) < 0.08 ? 0.3 : 0));
    });
  });
  part(b, (l) =>
    l.fill(X - 34, 30, X + 34, 37, (x, y) => {
      const u = (x - X) / 33;
      return Math.abs(u) > 1 || y > 37 - u * u * 3 || y < 31 - u * u * 2 ? null : pick(INK, 1 - (y - 30) / 9);
    }),
  );
  part(b, (l) => {
    l.line([108, 108], [122, 62], 2, hex("f4efd8"));
    l.line([107, 110], [110, 102], 3, hex("8a3444"));
    l.ball([107, 112], [7, 6], ramp("2c3a30 44583f 5d7a56 84a072"));
  });
}

export function frostgrump(b: Layer) {
  const X = 65;
  part(b, (l) => {
    l.ball([X, 122], [46, 28], ramp("3d5890 5f7cb0 93abd0 c9daee f2f8fd"), [-0.6, -0.8], { fuzz: 0.06 });
    l.ball([X, 126], [24, 20], SNOWR, [-0.4, -0.8], { fuzz: 0.08 });
  });
  grump(b, "3d5890 5f7cb0 93abd0 b7cde6 dfeaf6 ffffff", "ffffff", "5f7cb0", "2c70b8 50b0f0 b0e8ff ffffff");
  part(b, (l) => {
    for (let k = -4; k <= 4; k++) {
      const x = X + k * 7.6,
        n = 8 + ((k * k * 5) % 7);
      for (let d = 0; d < n; d += 0.4)
        l.line(
          [x - (1 - d / n) * 2.2, 88 + d - k * k * 0.5],
          [x + (1 - d / n) * 2.2, 88 + d - k * k * 0.5],
          0.8,
          pick(ramp("93d0f0 d0f0ff ffffff"), 1 - d / n),
        );
    }
  });
  part(b, (l) => {
    l.fill(X - 32, 8, X + 32, 38, (x, y) => {
      const u = (x - X) / 30,
        w = (y - 38) / 28;
      if (u * u + w * w > 1) return null;
      const z = (x - X + 200) % 16,
        dent = Math.abs(z - 8) / 2.6;
      return Math.abs(y - 25 - dent) < 2
        ? pick(SNOWR, 0.85 - u * 0.4)
        : pick(RED, 0.75 - u * 0.5 + (38 - y) / 90);
    });
  });
  part(b, (l) =>
    l.fill(X - 36, 33, X + 36, 43, (x, y) => {
      const u = (x - X) / 35;
      return Math.abs(u) > 1 || y > 42 - u * u * 2 || y < 34
        ? null
        : pick(SNOWR, 0.95 - u * 0.35 - ((x - X + 200) % 5 < 1.2 ? 0.35 : 0));
    }),
  );
  part(b, (l) => l.ball([X, 8], [8.5, 7.5], SNOWR, [-0.5, -0.7], { fuzz: 0.2 }));
}
