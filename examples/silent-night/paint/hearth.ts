import { Layer, OUT, WOOD, hex, part, pick, ramp } from "./brush";

export function flames(b: Layer, f: number) {
  const FIRE = ramp("8a2a12 d9501c f58a2a fdc35a fff3b0");
  b.fill(-184, 60, -134, 97, (x, y) => {
    const u = (x + 159) / 23,
      t = (97 - y) / 34,
      w = Math.sin(x / 3.1 + f * 2.1) * 0.16 + Math.sin(x / 1.9 - f * 2.9) * 0.1,
      top = (1 - u * u) * (0.72 + w);
    return Math.abs(u) > 1 || t > top ? null : pick(FIRE, (1 - t / top) * 0.9 + 0.12 - Math.abs(u) * 0.25);
  });
  part(b, (l) => {
    for (const [x0, y0, x1, y1] of [
      [-180, 95, -142, 91],
      [-177, 90, -139, 95],
    ] as const)
      for (let k = 0; k <= 1; k += 0.01)
        l.ball([x0 + (x1 - x0) * k, y0 + (y1 - y0) * k], [2.4, 2.6], WOOD, [-0.2, -0.9]);
  });
}

export function cat(b: Layer, up: boolean) {
  const C = ramp("5a2e14 8f4a1c c8712a e89a4a ffc880"),
    d = up ? 1 : 0;
  part(b, (l) => {
    l.ball([0, -6 - d / 2], [12, 6.4 + d / 2], C);
    for (let k = 0; k < 4; k++) l.line([-5 + k * 4, -12 + (k % 3) - d], [-4 + k * 4, -8], 1, C[1]);
    l.ball([-10, -5], [6, 5], C);
    for (const s of [-13.5, -8])
      l.fill(s - 2, -13, s + 2, -8, (x, y) => (Math.abs(x - s) < (y + 13) * 0.5 ? C[3] : null));
    for (const s of [-12.5, -8]) l.line([s - 1, -5], [s + 1, -5], 1, OUT);
    l.dot(-10.6, -3.6, hex("ff9aa8"), 1.4);
    for (let k = 0; k < 22; k++) l.dot(11 - k * 0.75, -2 + Math.sin(k / 5) * 1.2, k % 5 < 2 ? C[1] : C[3], 3);
  });
}
