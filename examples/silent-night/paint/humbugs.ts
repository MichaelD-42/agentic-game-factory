import {
  type At,
  BROWN,
  type C,
  GREEN,
  LILA,
  Layer,
  OUT,
  PINK,
  RED,
  SNOWR,
  heart,
  hex,
  part,
  pick,
  ramp,
  rnd,
  shadow,
  view,
} from "./brush";

/** A grump's middle, size and scale, the middle of its mouth and what it wears: h a hat (g a green one), s a scarf, t teeth. */
type Body = { x: number; cy: number; r: number; q: number; m: number; wear: string };

const EYES = [-0.52, 0.18];
function gaze(l: Layer, { x, cy, r, q }: Body, calm: boolean) {
  for (const e of EYES) {
    const px = x + e * r,
      py = cy - r * 0.06;
    if (calm)
      for (let a = -3.2 * q; a <= 3.2 * q; a += 0.4)
        l.line([px + a, py + (a * a) / (3.4 * q) - 2 * q], [px + a, py + (a * a) / (3.4 * q) - q], 1, OUT);
    else {
      l.ball([px, py], [3.9 * q, 3.7 * q], [OUT, OUT]);
      l.ball([px, py], [3.3 * q, 3.1 * q], ramp("cfc8a0 fffbe6"));
      l.box(px - 2.4 * q, py - 0.9 * q, px - 0.4 * q, py + 1.3 * q, OUT);
    }
  }
}

function calmFace(l: Layer, { x, cy, r, q, m }: Body) {
  for (let a = -5 * q; a <= 5 * q; a += 0.4)
    l.line(
      [m + a, cy + r * 0.44 - (a * a) / (8 * q)],
      [m + a, cy + r * 0.44 - (a * a) / (8 * q) + 0.8],
      1,
      OUT,
    );
  for (const e of [-0.8, 0.47]) l.ball([x + e * r, cy + r * 0.22], [2.4 * q, 1.6 * q], ramp("e0508a ff7aa8"));
}

function grumpyFace(l: Layer, { x, cy, r, q, m, wear }: Body) {
  for (let a = 0; a <= 7.5 * q; a += 0.4)
    for (const [e, s] of [
      [EYES[0], 1],
      [EYES[1], -1],
    ])
      l.line(
        [x + e * r + s * (a - 4.6 * q), cy - r * 0.44 + a * 0.5],
        [x + e * r + s * (a - 4.6 * q), cy - r * 0.44 + a * 0.5 + 1.1 * q],
        1.2,
        OUT,
      );
  if (wear.includes("t")) {
    l.fill(m - 5 * q, cy + r * 0.3, m + 5 * q, cy + r * 0.66, (p, v) =>
      (p - m + 50 * q) % (2.5 * q) < 0.5 * q ? OUT : Math.abs(v - cy - r * 0.48) < 0.45 ? OUT : hex("f4efd8"),
    );
  } else
    for (let a = -5 * q; a <= 5 * q; a += 0.4)
      l.line(
        [m + a, cy + r * 0.34 + (a * a) / (9 * q)],
        [m + a, cy + r * 0.34 + (a * a) / (9 * q) + q],
        1,
        OUT,
      );
}

function scarf(l: Layer, { x, cy, r }: Body) {
  l.fill(x - r * 1.02, cy + r * 0.54, x + r * 1.02, cy + r * 0.84, (p, v) =>
    Math.hypot((p - x) / r, (v - cy) / r) < 1.06
      ? (p + v * 0.6 + 400) % 6 < 3
        ? hex("eef4f8")
        : hex("c8423b")
      : null,
  );
  l.fill(x + r * 0.3, cy + r * 0.8, x + r * 0.62, cy + r * 1.2, (p, v) =>
    (v + 400) % 5 < 2.5 ? hex("c8423b") : hex("eef4f8"),
  );
}

function hat(l: Layer, { x, cy, r, q, wear }: Body) {
  const c = wear.includes("g") ? ramp("1a3d2a 2a5f3a 4a8f4e 7ab86a") : ramp("6a1f20 a8302c d9524a f59a7a");
  l.fill(x - r, cy - r * 1.3, x + r, cy - r * 0.55, (p, v) => {
    const u = (p - x) / (r * 0.84),
      w = (v - cy + r * 0.6) / (r * 0.62);
    return u * u + w * w < 1 && w < 0
      ? pick(c, 0.6 - u * 0.5 - ((p - x + 400) % (4 * q) < q ? 0.2 : 0))
      : null;
  });
  l.fill(x - r * 0.9, cy - r * 0.72, x + r * 0.9, cy - r * 0.46, (p) =>
    pick(SNOWR, 0.85 - (p - x) / r / 2 - ((p - x + 400) % (3 * q) < 0.8 ? 0.3 : 0)),
  );
  l.ball([x, cy - r * 1.26], [r * 0.24, r * 0.22], SNOWR);
}

function humbug(b: Layer, [x, y]: At, r: number, col: C[], { wear = "", calm = false } = {}) {
  shadow(b, x, y + 1, r * 1.05);
  const q = r / 14;
  part(b, (l) => {
    const cy = y - r * 0.95;
    for (const s of [-0.42, 0.42])
      l.ball([x + s * r, y - 1], [r * 0.32, 2.8 * q + 0.6], ramp("1c2028 2e343e 454d5a"));
    for (const s of [-1, 1]) l.ball([x + s * r * 0.96, cy + r * 0.32], [r * 0.2, r * 0.27], col);
    if (!wear.includes("h"))
      for (const [a, h] of [
        [-0.24, 1.12],
        [0, 1.26],
        [0.26, 1.14],
      ])
        l.line([x + a * r * 0.7, cy - r * 0.8], [x + a * r, cy - h * r], 1.8 * q, col[3]);
    l.ball([x, cy], [r, r * 0.92], col, [-0.75, -0.55], { fuzz: 0.1 });
    for (let i = 0; i < r; i++) {
      const a = rnd() * 6.28,
        d = Math.sqrt(rnd()) * r * 0.8;
      l.line(
        [x + Math.cos(a) * d, cy + Math.sin(a) * d],
        [x + Math.cos(a) * d + 0.6, cy + Math.sin(a) * d + 1.4 * q],
        0.7,
        Math.cos(a) + Math.sin(a) < 0 ? col[4] : col[1],
      );
    }
    const body = { x, cy, r, q, m: x - r * 0.17, wear };
    gaze(l, body, calm);
    (calm ? calmFace : grumpyFace)(l, body);
    if (wear.includes("s")) scarf(l, body);
    if (wear.includes("h")) hat(l, body);
  });
}

export const back = (b: Layer) => {
  for (const [x, y, r, c, w] of [
    [222, 148, 10, GREEN, ""],
    [245, 147, 10, LILA, "h"],
    [268, 148, 10, BROWN, "s"],
    [291, 147, 10, RED, ""],
    [313, 149, 10, GREEN, "hg"],
    [336, 148, 10, LILA, ""],
    [358, 149, 10, BROWN, "h"],
  ] as const)
    humbug(b, [x + view.foe, y], r, c, { wear: w });
};
export const middle = (b: Layer) => {
  for (const [x, y, r, c, w] of [
    [231, 161, 13, BROWN, "h"],
    [258, 161, 13.5, GREEN, "t"],
    [285, 162, 13.5, LILA, "s"],
    [312, 162, 14, BROWN, "hg"],
    [341, 162, 14, RED, "t"],
  ] as const)
    humbug(b, [x + view.foe, y], r, c, { wear: w });
};
export const front = (b: Layer) => {
  humbug(b, [270 + view.foe, 178], 16.5, RED, { wear: "t" });
  humbug(b, [304 + view.foe, 180], 18, GREEN, { wear: "h" });
  humbug(b, [343 + view.foe, 180], 17, BROWN, { wear: "s" });
  humbug(b, [235 + view.foe, 178], 15, PINK, { wear: "", calm: true });
  for (const [x, y] of [
    [217, 146],
    [247, 139],
  ])
    part(b, (l) => heart(l, x + view.foe, y));
};
