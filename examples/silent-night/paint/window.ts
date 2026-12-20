import { Layer, SNOWR, WOOD, hex, part, pick, ramp, rnd, view } from "./brush";
import { MR } from "./sky";
import { fir } from "./things";

export function outside(b: Layer) {
  // the window's view, the frame comes as its own layer over the falling snow
  b.fill(98, -50, 174, 26, (x, y) => pick(ramp("0b1430 14224a 23386a 3d5890"), (y + 50) / 80));
  b.ball([156, -34], [7, 7], MR);
  for (let k = 0; k < 14; k++) b.dot(100 + rnd() * 72, -48 + rnd() * 40, hex("d5e1ee"));
  b.fill(98, -10, 174, 26, (x, y) => {
    const h = 8 - Math.abs(((x * 0.9 + 12) % 34) - 17) * 0.9 - Math.sin(x / 9) * 2;
    return y < h ? null : y < h + 5 ? hex("b7c9e2") : pick(ramp("1a2a4c 2c4272 4f6ca0"), 0.8 - (y - h) / 34);
  });
  for (const [x, h] of [
    [106, 26],
    [120, 19],
    [166, 24],
    [148, 15],
  ] as const)
    fir(b, x, 27, h, { far: false, snow: 0.55 });
  b.fill(98, 20, 174, 26, (x, y) => (y > 22 + Math.sin(x / 12) ? pick(SNOWR, 0.7 - x / 600) : null));
}

export function pane(b: Layer) {
  part(b, (l) =>
    l.fill(93, -55, 179, 33, (x, y) => {
      const in1 = x > 98 && x < 174 && y > -50 && y < 26,
        bar = Math.abs(x - 136) < 1.8 || Math.abs(y + 12) < 1.8;
      return in1 && !bar
        ? null
        : y > 27
          ? pick(WOOD, 0.95 - (y - 27) / 8)
          : pick(WOOD, 0.7 - (x - 93) / 150 - (y + 55) / 200);
    }),
  );
  for (const [cx, cy] of [
    [98, 26],
    [138, 26],
    [98, -14],
    [138, -14],
  ] as const)
    b.fill(cx, cy - 12, cx + 36, cy, (x, y) => {
      const d = Math.min(x - cx, cx + 36 - x),
        h = 5 + Math.sin(x / 5) * 1.5 - Math.min(d, 12) * 0.35;
      return cy - y < h && b.px[view.dy * view.w + view.dx] < 0 ? pick(SNOWR, 0.95 - (cy - y) / 12) : null;
    });
  for (const x of [104, 168])
    part(b, (l) =>
      l.fill(x - 14 + (x < 136 ? -4 : 4), -58, x + 14 + (x < 136 ? -4 : 4), 4, (p, v) => {
        const edge = x < 136 ? p - 90 : 182 - p,
          w = 18 - ((v + 58) / 62) ** 1.5 * 9 + (v > -6 ? 2 : 0);
        return edge < 0 || edge > w
          ? null
          : pick(ramp("45181f 70262c a03c3e cc6258"), 0.65 + Math.sin(p * 1.3) * 0.25);
      }),
    );
}
