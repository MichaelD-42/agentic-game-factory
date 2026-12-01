// The Wichtel's walk, pure TypeScript: the night is simulated here and Phaser only draws it.

const TURN = 0.2; // sideways input below this keeps facing, so a wobbling thumb does not flip him
export const SPEED = 90; // px/s: crosses the 480 px screen in about 5 s, room to dodge a horde

export type Wichtel = { x: number; y: number; prevX: number; prevY: number; facing: 1 | -1 };

export function wichtel(x: number, y: number): Wichtel {
  return { x, y, prevX: x, prevY: y, facing: 1 };
}

/** One fixed step; (mx, my) is the input, clamped to length 1 so diagonals are no faster. */
export function walk(w: Wichtel, mx: number, my: number, dt: number, speed = SPEED) {
  const scale = Math.min(1, 1 / (Math.hypot(mx, my) || 1)) * speed * dt;
  w.prevX = w.x;
  w.prevY = w.y;
  w.x += mx * scale;
  w.y += my * scale;
  if (Math.abs(mx) > TURN) w.facing = mx > 0 ? 1 : -1;
}
