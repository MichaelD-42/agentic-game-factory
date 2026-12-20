import { Layer, OUT, hex, part, pick, ramp, rnd, view } from "./brush";

export const KX = () => 243 + view.foe;
export const KY = 105;
function iceCrown(l: Layer, X: number, Y: number) {
  const IC = ramp("3d5890 5f7cb0 93abd0 c9daee f2f8fd ffffff");
  l.fill(X - 26, Y - 67, X + 26, Y - 30, (x, y) => {
    const u = x - X,
      k = Math.max(-2, Math.min(2, Math.round(u / 12.5))),
      d = u - k * 12.5,
      peak = Y - 64 + Math.abs(k) * 3.4 + (Math.abs(d) / 6.25) * 17,
      foot = Y - 34 + (u * u) / 120;
    if (Math.abs(u) > 25.5 || y > foot || y < Math.min(peak, foot - 8)) return null;
    if (y > foot - 1.6 || Math.abs(y - foot + 7.5) < 0.6) return hex("5f7cb0");
    return pick(IC, (d > 0 ? 0.35 : 0.82) - (y - Y + 64) / 90 + (Math.abs(d) < 0.7 ? 0.3 : 0));
  });
  for (const k of [-1, 0, 1]) {
    l.ball([X + k * 12.5, Y - 38 + k * k * 1.2], [2.6, 2.6], ramp("7a1f2a c8423b ff8a7a"));
    l.dot(X + k * 12.5 - 1.4, Y - 39.6 + k * k * 1.2, hex("ffffff"), 0.8);
  }
}

export function king(b: Layer, blink = false) {
  const X = KX(),
    Y = KY;
  part(b, (l) => {
    const K = ramp("141d1b 1c2825 26352d 33483b 46604d 5f7d60");
    l.ball([X, Y], [45, 43], K, [-0.6, -0.8], { fuzz: 0.07, rim: hex("c9c08a"), side: 1 });
    for (const s of [-1, 1]) {
      l.ball([X + s * 31, Y - 31], [9, 10], K, [-0.5, -0.7], { fuzz: 0.12 });
      l.ball([X + s * 31, Y - 30], [5, 6], ramp("3a2230 5c3444"));
    }
    for (let i = 0; i < 90; i++) {
      const a = rnd() * 6.28,
        r = Math.sqrt(rnd()) * 39,
        x = X + Math.cos(a) * r,
        y = Y + Math.sin(a) * r * 0.95;
      const c = x - X + (y - Y) < -12 ? "5f7d60" : "1c2825";
      l.line([x, y], [x + 1, y + 2.5], 0.7, hex(c));
      l.line([x + 2, y], [x + 1, y + 2.5], 0.7, hex(c));
    }
    for (const s of [-1, 1]) {
      const ex = X + s * 17,
        ey = Y - 8;
      l.ball([ex, ey], [10.5, 9.5], ramp("141d1b 1c2825"), [0, 0]);
      if (blink) {
        for (let a = -8; a <= 8; a += 0.5)
          l.line([ex + a, ey + 3 - (a * a) / 40], [ex + a, ey + 4.4 - (a * a) / 40], 1, hex("5f7d60"));
      } else {
        l.fill(ex - 9, ey - 8, ex + 9, ey + 8, (x, y) => {
          const d = Math.hypot((x - ex) / 8.4, (y - ey) / 7.4);
          return d < 1 ? pick(ramp("d9692f f59e42 fdd36a fff3b0"), 1.15 - d) : null;
        });
        l.ball([ex - 4, ey + 1.5], [2.2, 3.4], [OUT, OUT]);
        l.dot(ex - 4, ey - 0.6, hex("ffffff"));
      }
      for (let k = 0; k < 25; k += 0.5) {
        const y = Y - 10.5 - k * 0.42 - Math.sin(k / 8) * 1.5;
        l.line([X + s * (3.5 + k), y], [X + s * (3.5 + k), y - 6 + k * 0.1], 1, OUT);
        if (k % 3 < 0.5) l.line([X + s * (3.5 + k), y - 5], [X + s * (5 + k), y - 8], 0.8, OUT);
      }
    }
    l.fill(X - 22, Y + 8, X + 22, Y + 28, (x, y) => {
      const u = x - X,
        up = Y + 11 + (u * u) / 46,
        lo = up + 9 - Math.abs(u) / 3.1;
      if (y < up || y > lo || Math.abs(u) > 21) return null;
      const t = (((u + 2.5) % 10) + 10) % 10;
      if (t < 5 && Math.abs(u) < 18 && y < up + 5 - Math.abs(t - 2.5) * 1.6) return hex("f4efd8");
      return y > lo - 2.5 && Math.abs(u) < 9 ? hex("8a3444") : OUT;
    });
    l.ball([X, Y + 4], [6.5, 4.6], ramp("26352d 46604d 6f9070 a5c09a"), [-0.4, -0.8]);
    for (const s of [-1, 1]) l.dot(X + s * 2.6 - 0.5, Y + 6, OUT, 1.4);
    iceCrown(l, X, Y);
  });
}
