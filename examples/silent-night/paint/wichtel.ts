import { Layer, OUT, bay, glow, hex, part, pick, ramp, shadow, view } from "./brush";

export const X = 110,
  Y = 174,
  LX = 150,
  LY = 111;
const FACE = ramp("a85c3c d98c66 eeb08a fcd2ae"),
  FELT = ramp("4f1518 7a2022 a32c2a c43e36 de5f4c f08a6c"),
  BEARD = ramp("7d88a0 a9b3c4 cdd5de e9ecee fbfaf4 fff0cc"),
  WOOL = ramp("2b2f38 3f4550 585f6b 767d88 989da3 cfc3a4"),
  BOOT = ramp("33302f 4d4844 6b645d 8d857a b0a696"),
  H0 = 7;
const weave = (x: number, y: number) => ((Math.floor(x / 1.5) + Math.floor(y / 1.5)) % 2 ? 0.05 : -0.05);
/** How he stands on the title: his free arm down, drawn back with a cookie, or flung up; his cap's tip swung `tip` px; his head `nod` px up. */
export type Pose = { arm?: "down" | "back" | "up"; tip?: number; nod?: number; blink?: boolean };

function trunk(b: Layer, arm: Pose["arm"]) {
  part(b, (l) => {
    for (const s of [-1, 1]) {
      const bx = X + s * 11;
      l.fill(bx - 6, Y - 15, bx + 6, Y - 3, (x, y) => pick(BOOT, 0.5 + (x - bx) / 14 + weave(x, y)));
      l.ball([bx + 2, Y - 4], [9.5, 5.4], BOOT, [0.5, -0.6]);
      l.ball([bx + 11, Y - 7.5], [2.6, 2.6], BOOT, [0.5, -0.5]);
      l.fill(bx - 6, Y - 12.5, bx + 6, Y - 10.8, (x) =>
        Math.floor((x + 400) / 2) % 2 ? hex("c43e36") : hex("e9ecee"),
      );
    }
    l.fill(X - 28, Y - 46, X + 28, Y - 11, (x, y) => {
      const v = (y - Y + 46) / 35,
        half = 15 + 10.5 * Math.sqrt(Math.max(0, v));
      if (v < 0 || Math.abs(x - X) > half || y > Y - 12 + Math.sin(x * 1.1) * 0.8) return null;
      if (x - X > half - 1.6) return hex("f5cc8e");
      const fold = Math.sin((x - X) / 2.9 + v * 3) > 0.8 && v > 0.6 ? -0.2 : 0;
      return pick(WOOL, 0.42 + (x - X) / half / 2.5 - v * 0.08 + fold + weave(x, y));
    });
    l.fill(X - 24.5, Y - 21, X + 24.5, Y - 18, (x, y) =>
      pick(
        ramp("3f2818 6b4a2c a87850"),
        0.4 + (x - X) / 50 + (Math.floor((x + y + 400) / 2) % 2 ? 0.2 : -0.2),
      ),
    );
    l.line([X + 12, Y - 18], [X + 11, Y - 11], 1.6, hex("a87850"));
    l.line([X + 14, Y - 18], [X + 16, Y - 12], 1.6, hex("6b4a2c"));
    if (arm !== "down") return;
    l.line([X - 17, Y - 38], [X - 27, Y - 26], 9.5, hex("3f4550"));
    l.line([X - 17, Y - 40], [X - 26, Y - 29], 4, hex("585f6b"));
    l.ball([X - 29, Y - 21], [6.2, 6.2], FELT, [-0.3, -0.6]);
    l.ball([X - 24.3, Y - 23.5], [2.3, 3], FELT.slice(1));
    l.line([X - 24.5, Y - 24], [X - 30.5, Y - 28], 2.4, hex("e9ecee"));
  });
}

/** His free arm on its way through a throw. */
function throwing(b: Layer, back: boolean) {
  const [x, y] = back ? [X - 36, Y - 48] : [X - 27, Y - 70];
  part(b, (l) => {
    l.line([X - 17, Y - 37], [x + 2, y + 6], 9.5, hex("3f4550"));
    l.line([X - 17, Y - 39], [x + 1, y + 5], 4, hex("585f6b"));
    l.line([x - 3, y + 4], [x + 5, y + 6], 2.4, hex("e9ecee"));
    l.ball([x, y], [6.2, 6.2], FELT, [-0.3, -0.6]);
  });
  if (back) cookies(b, [[x - 3, y - 8, 5]], false);
}

function raisedArm(b: Layer) {
  part(b, (l) => {
    l.line([X + 14, Y - 37], [X + 31, Y - 54], 9.5, hex("585f6b"));
    l.line([X + 15, Y - 40], [X + 30, Y - 56], 3.5, hex("989da3"));
    l.line([X + 30, Y - 58.5], [X + 35, Y - 53], 2.4, hex("fde6b8"));
    l.ball([X + 37.5, Y - 60.5], [6, 6], FELT, [0.6, 0.2]);
  });
}

function headAndCap(b: Layer, tip: number, blink: boolean) {
  part(b, (l) => {
    l.fill(X - 25, Y - 66 + H0, X + 25, Y - 8, (x, y) => {
      const v = (y - Y + 62 - H0) / 43;
      if (v < 0) return null;
      const half = 21 * Math.sqrt(Math.max(0, 1 - Math.max(0, v - 0.2) ** 2)),
        hem = Math.sin(x / 1.6) * 1.8;
      if (Math.abs(x - X) > half + Math.sin(y / 1.9) * 1.5 || y > Y - 13 + hem - Math.abs(x - X) * 0.25)
        return null;
      const lock = Math.sin((x - X) / 2.3 + Math.sin(y / 5.5) * 1.7);
      return pick(BEARD, 0.5 + (x - X) / 56 + (lock > 0.75 ? 0.22 : lock < -0.7 ? -0.28 : 0) - v * 0.12);
    });
    l.ball([X + 1, Y - 64 + H0], [17, 8.5], FACE, [0.5, -0.1]);
    for (const ex of [-5.5, 10.5]) {
      if (blink) l.box(X + ex - 2, Y - 64.5 + H0, X + ex + 2, Y - 64 + H0, OUT);
      else {
        l.ball([X + ex, Y - 64.5 + H0], [2.1, 2.5], [OUT, OUT]);
        l.dot(X + ex + 0.4, Y - 66 + H0, hex("ffffff"), 1);
      }
      l.line([X + ex - 4, Y - 61 + H0], [X + ex - 4, Y - 60.4 + H0], 1, hex("a85c3c"));
    }
    for (const c of [-10.5, 15]) l.ball([X + c, Y - 59.5 + H0], [3.6, 2.4], ramp("d9705f f09a8a"));
    for (const s of [-1, 1])
      l.fill(X + 2.5 + s * 8 - 10, Y - 60 + H0, X + 2.5 + s * 8 + 10, Y - 48 + H0, (x, y) => {
        const d = Math.abs(x - X - 2.5),
          u = (x - X - 2.5 - s * 8) / 10,
          v = (y - Y + 56 - H0 - d * 0.2) / (4.2 - d * 0.1);
        return u * u + v * v < 1
          ? v > 0.6
            ? hex("a9b3c4")
            : pick(BEARD, 0.8 - v * 0.3 + Math.sin(x * 1.5) * 0.06)
          : null;
      });
    l.ball([X + 2.5, Y - 61 + H0], [6.6, 5.6], ramp("a8482f d9705f f09a80 ffc8ac fff0dc"), [0.45, -0.7]);
    // the cap: tall grey-red felt pulled low over the brow, no fur and no bobble, its tip worn soft and bent back
    l.fill(X - 46, Y - 110, X + 26, Y - 63 + H0, (x, y) => {
      const v = (y - Y + 101) / (36 + H0 - 1);
      if (v < 0) return null;
      const t = Math.max(0, 1 - v),
        c = X - (30 + tip) * t ** 2.1,
        half = 1.6 + 20.5 * v ** 0.95;
      const low = Y - 66 + H0 + ((x - X) / 22) ** 2 * 3.4;
      if (Math.abs(x - c) > half || y > low) return null;
      if (y > low - 5) return pick(FELT, (y > low - 1.2 ? 0.1 : 0.34) + (x - X) / 60 + weave(x, y));
      const f = Math.sin(v * 8.5 + (x - c) / 6.5);
      return pick(FELT, 0.5 + (x - c) / half / 2.6 + (f > 0.86 ? -0.28 : f < -0.9 ? 0.14 : 0) + weave(x, y));
    });
    l.line([X - 29 - tip, Y - 101], [X - 35 - tip * 1.4, Y - 96], 3.4, FELT[2]);
    l.ball([X - 35.5 - tip * 1.4, Y - 94.5], [2.2, 2.8], FELT);
  });
}

export function wichtel(b: Layer, { arm = "down", tip = 0, nod = 0, blink = false }: Pose = {}) {
  shadow(b, X, Y, 27);
  trunk(b, arm);
  if (arm !== "down") throwing(b, arm === "back");
  raisedArm(b);
  view.oy -= nod;
  headAndCap(b, tip, blink);
  view.oy += nod;
}

export const halo = (b: Layer) =>
  b.tint(LX - 40, LY - 36, LX + 42, LY + 46, (x, y, c) => {
    const s = 0.75 * (1 - Math.hypot(x - LX, y - LY - 5) / 40);
    const q = Math.floor(s * 7 + bay()) / 7;
    return q > 0 ? glow(c, hex("ffae3c"), q * 0.62) : c;
  });
export const lantern = (b: Layer) =>
  part(b, (l) => {
    for (let a = -4; a <= 4; a += 0.4) l.dot(LX + a - 0.5, LY - 8.5 + (a * a) / 4.2, hex("8f9cb0"), 1.2);
    l.box(LX - 3, LY - 5.5, LX + 3, LY - 4, hex("5f6f8c"));
    l.box(LX - 5.5, LY - 4, LX + 5.5, LY - 1.5, hex("43506c"));
    l.box(LX - 5.5, LY - 4, LX + 5.5, LY - 3.4, hex("8f9cb0"));
    l.fill(LX - 5, LY - 1.4, LX + 5, LY + 11.5, (x, y) => {
      if (Math.abs(x - LX) > 4.2) return hex("43506c");
      const f = Math.hypot((x - LX) / 1.9, (y - LY - 6.5) / 4.4);
      return f < 1
        ? pick(ramp("ffd060 fff6d6 ffffff"), 1.1 - f)
        : pick(ramp("e0802a f9a83e fdcf62"), 1.1 - Math.hypot((x - LX) / 7, (y - LY - 6) / 8));
    });
    l.box(LX - 6, LY + 11.6, LX + 6, LY + 14, hex("43506c"));
    l.box(LX - 6, LY + 11.6, LX + 6, LY + 12.2, hex("8f9cb0"));
  });

export const cookies = (b: Layer, list: number[][], flying = true) => {
  for (const [x, y, r] of list) {
    for (let k = 1; flying && k < 10; k++)
      if (k % 3) b.dot(x - r - k * 1.7, y - 1 - k * 0.8 + (k % 2) * 3, hex(k % 2 ? "fde68a" : "d9a066"), 0.8);
    part(b, (l) => {
      l.ball([x, y], [r, r], ramp("8a5a38 b87f48 dba56c f5cc8e"));
      for (const [a, c] of [
        [-2.4, -1.4],
        [0.8, 1.8],
        [1.8, -2.4],
        [-1.8, 1.8],
        [2.8, 0.4],
      ])
        l.dot(x + (a * r) / 5, y + (c * r) / 5, hex("4a2a18"), 1.2);
    });
  }
};
