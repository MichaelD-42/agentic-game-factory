// The Wichtel's walk, pure TypeScript: the night is simulated here and Phaser only draws it.

const TURN = 0.2; // sideways input below this keeps facing, so a wobbling thumb does not flip him
export const SPEED = 90; // px/s: crosses the 480 px screen in about 5 s, room to dodge a horde
export const SLIDE = 0.8; // s his velocity takes on ice to go from full speed to the keys' new aim

export const START = [240, 135] as const; // where he stands when a night begins

export type Wichtel = {
  x: number;
  y: number;
  prevX: number;
  prevY: number;
  facing: 1 | -1;
  vx: number; // px/s he moves: the keys' aim at once on snow, eased towards it on ice
  vy: number;
  ice: boolean; // on ice this step: his velocity eases, so he slides
  far: number; // share of its reach each of his gifts has: more with the lantern
};

export function wichtel(x: number, y: number): Wichtel {
  return { x, y, prevX: x, prevY: y, facing: 1, vx: 0, vy: 0, ice: false, far: 1 };
}

/** One fixed step; (mx, my) is the input, clamped to length 1 so diagonals are no faster; on ice he slides. */
export function walk(w: Wichtel, mx: number, my: number, dt: number, speed = SPEED) {
  const scale = Math.min(1, 1 / (Math.hypot(mx, my) || 1)) * speed;
  const dx = mx * scale - w.vx;
  const dy = my * scale - w.vy;
  const most = (speed * dt) / SLIDE; // px/s his velocity may change this step on ice
  const share = w.ice ? Math.min(1, most / (Math.hypot(dx, dy) || 1)) : 1;
  w.vx += dx * share;
  w.vy += dy * share;
  w.prevX = w.x;
  w.prevY = w.y;
  w.x += w.vx * dt;
  w.y += w.vy * dt;
  if (Math.abs(mx) > TURN) w.facing = mx > 0 ? 1 : -1;
}
