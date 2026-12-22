import { type Layer, OUT, hex, ramp } from "./brush";

export const [RED, GREEN, BLUE] = [
  ramp("6a1f20 a8302c d9524a f59a7a"),
  ramp("1a3d2a 2a5f3a 4a8f4e 8ac47a"),
  ramp("233a66 3a5f9e 5f8fd0 a4c8ee"),
];
export const [BEAK, FACE] = [ramp("a8481c e0782c f8a85c"), ramp("c27650 e8a77f f6c9a4 ffe2c4")];

/** An eye: cross under a slanting brow, or shut in a smile. */
export function eye(l: Layer, x: number, y: number, calm: boolean, slant = 1) {
  if (calm) {
    l.box(x, y - 1, x + 1, y - 1, OUT);
    l.dot(x - 1, y, OUT);
    l.dot(x + 2, y, OUT);
    return;
  }
  l.box(x, y - 1, x + 1, y, OUT);
  l.dot(x, y - 1, hex("ffffff"));
  l.line([x - 1, y - 2 - slant], [x + 2, y - 2], 1, OUT);
}
