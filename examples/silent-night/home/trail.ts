import type Phaser from "phaser";
import type { Route } from "./route";

const SIGN = 24; // px a sign is tall: the road passes its foot
const STEP = 2; // px along it between two dabs of snow
const PRINTS = 7; // px between two footprints
const DABS: [number, number, number, number][] = [
  [0x3d5f92, 18, 8, 1],
  [0x7797c6, 15, 6, 0],
  [0x92add4, 9, 3, -1],
]; // the road's colours: its shaded rim, its trodden snow and the light on it; each dab's width, height and px down
const PRINT = 0x3d5f92;

/** The road's middle from sign to sign: it swings out level at each and climbs between them, or on an upright phone the other
 * way round. It comes in from the view's edge. */
function* course({ signs, size, tall, gap }: Route) {
  const feet = signs.map(({ x, y }) => ({ x, y: y + SIGN * size }));
  const from = tall ? { x: feet[0].x * 3, y: feet[0].y - 10 } : { x: feet[0].x - gap, y: feet[0].y - 30 };
  for (const [k, to] of feet.entries()) {
    const a = k > 0 ? feet[k - 1] : from;
    const long = Math.hypot(to.x - a.x, to.y - a.y);
    for (let d = 0; d < long; d += STEP) {
      const t = d / long;
      const swung = t * t * (3 - 2 * t);
      const [u, v] = tall ? [swung, t] : [t, swung];
      yield { x: a.x + (to.x - a.x) * u, y: a.y + (to.y - a.y) * v, k, d };
    }
  }
}

/** The trodden road past every sign, drawn once under the places; faint towards a night not open yet. */
export function trail(scene: Phaser.Scene, way: Route, open: boolean[]) {
  const g = scene.add.graphics();
  const dabs = [...course(way)];
  for (const [color, w, h, down] of DABS)
    for (const { x, y, k } of dabs)
      for (let row = 0; row < h; row++) {
        const wide = Math.round((w * way.size * Math.sin((Math.PI * (row + 0.5)) / h)) / 2) * 2;
        g.fillStyle(color, open[k] ? 1 : 0.25);
        g.fillRect(Math.round(x) - wide / 2, Math.round(y) - h / 2 + row + down, wide, 1);
      }
  for (const { x, y, k, d } of dabs)
    if (open[k] && d % PRINTS < STEP)
      g.fillStyle(PRINT).fillRect(Math.round(x), Math.round(y) - 2 + (Math.floor(d / PRINTS) % 2) * 3, 2, 1);
  return g;
}
