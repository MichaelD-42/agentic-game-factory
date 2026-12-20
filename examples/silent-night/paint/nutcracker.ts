import { type C, GOLD, INK, Layer, OUT, SKIN, SNOWR, TOOTH, part, pick, ramp } from "./brush";
import { eyes } from "./grumps";

const X0 = 65;
// a bust's middle
function windUpKey(b: Layer) {
  part(b, (l) => {
    l.fill(6, 60, 34, 96, (x, y) => {
      const q = Math.min(Math.hypot(x - 15, y - 68), Math.hypot(x - 15, y - 88));
      return (q < 9 && q > 4) ||
        (x > 18 && x < 34 && Math.abs(y - 78) < 3.4) ||
        (Math.abs(x - 19) < 3 && Math.abs(y - 78) < 9)
        ? pick(GOLD, 0.9 - (y - 60) / 46)
        : null;
    });
  });
}

function uniform(b: Layer, cloth: C[]) {
  part(b, (l) => {
    l.fill(22, 82, 108, 118, (x, y) => {
      const u = Math.abs(x - X0),
        top = 84 + Math.max(0, u - 20) * 0.22;
      return y < top || u > 42 ? null : pick(cloth, 0.72 - (x - X0) / 90 - (y - 84) / 90);
    });
  });
  part(b, (l) => {
    for (const s of [-1, 1]) {
      l.ball([X0 + s * 36, 90], [12, 6], GOLD, [-0.5, -0.8]);
      for (let k = -9; k <= 9; k += 3)
        l.line([X0 + s * 36 + k, 94], [X0 + s * 36 + k, 101], 1.4, GOLD[k % 2 ? 2 : 1]);
    }
  });
  for (let y = 96; y < 118; y += 7) {
    for (const s of [-1, 1]) b.line([X0, y], [X0 + s * 16, y - 3], 1.8, GOLD[s < 0 ? 3 : 2]);
    b.ball([X0, y], [2.6, 2.6], GOLD);
  }
}

function woodenFace(b: Layer) {
  part(b, (l) => {
    l.fill(X0 - 27, 42, X0 + 27, 90, (x, y) => {
      const u = (x - X0) / 27;
      return Math.abs(u) > 1 - Math.max(0, y - 82) / 14
        ? null
        : pick(SKIN, 0.78 - u * 0.42 - Math.max(0, Math.abs(u) - 0.7));
    });
  });
  for (const s of [-1, 1]) b.ball([X0 + s * 19, 64], [5, 4], ramp("cc6a50 e0806a f09a80"));
  eyes(b, [X0, 54], 12, 6, { look: 0.4, iris: "cfc8a0 fffbe6 ffffff" });
  part(b, (l) => l.ball([X0, 62], [5.5, 6.5], ramp("a84a34 d9704e f0a07c ffd0b0")));
  part(b, (l) => {
    l.box(X0 - 18, 74, X0 + 18, 88, OUT);
    for (const [y, h] of [
      [75, 5.4],
      [81.6, 5.4],
    ])
      for (let k = -3; k < 3; k++)
        l.fill(X0 + k * 6 + 0.6, y, X0 + k * 6 + 5, y + h, (x, v) => pick(TOOTH, 0.9 - (v - y) / 12));
  });
  part(b, (l) => {
    for (const s of [-1, 1])
      for (let k = 0; k <= 30; k += 0.4) {
        const y = 69 + Math.sin(k / 9) * 3 - Math.max(0, k - 18) ** 1.5 * 0.2,
          w = 4.6 - Math.abs(k - 9) * 0.14;
        l.line(
          [X0 + s * k, y - w],
          [X0 + s * k, y + w],
          1,
          pick(SNOWR, 0.85 - k / 60 - (s > 0 ? 0.15 : 0) - (Math.floor(k) % 4 === 0 ? 0.2 : 0)),
        );
      }
  });
}

function shako(b: Layer, plume: string) {
  part(b, (l) => {
    l.ball([X0, 6], [8, 8], ramp(plume), [-0.5, -0.7], { fuzz: 0.2 });
    l.fill(X0 - 26, 10, X0 + 26, 40, (x, y) => {
      const u = (x - X0) / (24 + (40 - y) * 0.08);
      return Math.abs(u) > 1 ? null : pick(INK, 0.75 - u * 0.5 - (Math.abs(u + 0.55) < 0.07 ? -0.3 : 0));
    });
    for (const y of [12, 35]) l.fill(X0 - 26, y, X0 + 26, y + 2, (x) => pick(GOLD, 0.8 - (x - X0) / 60));
  });
  part(b, (l) => {
    l.fill(X0 - 33, 39, X0 + 33, 46, (x, y) => {
      const u = (x - X0) / 32;
      return Math.abs(u) > 1 || y > 45 - u * u * 3 || y < 40
        ? null
        : pick(INK, 0.9 - (y - 39) / 8 - Math.abs(u) * 0.2);
    });
  });
  part(b, (l) => {
    l.fill(X0 - 11, 16, X0 + 11, 33, (x, y) => {
      const u = Math.abs(x - X0),
        w = 10.5 - Math.abs(y - 22) * 0.75;
      return u > w ? null : pick(GOLD, 0.85 - (x - X0) / 26 - (y - 16) / 34);
    });
    l.ball([X0, 23], [3.4, 3.6], ramp("7a1f2a c8423b ff8a7a"));
  });
}

export function nutcracker(b: Layer, coat: string, plume: string, key: boolean) {
  if (key) windUpKey(b);
  uniform(b, ramp(coat));
  woodenFace(b);
  shako(b, plume);
}
