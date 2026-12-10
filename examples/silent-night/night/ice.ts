export const TILE = 512; // px: the snow's tile, big enough that its repeat hides among the trees; the ice repeats with it

// The frozen lake's ice: patches on the ground tile, repeated with it, so the simulation and the drawn ground agree.
// [x, y, rx, ry] in the tile: together about a third of it.
const PATCHES = [
  [110, 120, 100, 60],
  [360, 300, 130, 75],
  [120, 400, 90, 55],
  [400, 70, 80, 45],
  [250, 190, 62, 40],
];
const WOBBLE = 0.12; // how far a patch's shore wanders in and out, so no patch reads as a drawn ellipse

/** Whether the world point (x, y) is on the lake's ice. */
export function onIce(x: number, y: number) {
  for (const [cx, cy, rx, ry] of PATCHES) {
    const dx = wrap(x - cx) / rx;
    const dy = wrap(y - cy) / ry;
    const a = Math.atan2(dy, dx);
    if (dx * dx + dy * dy < 1 + WOBBLE * Math.sin(5 * a + cx) * Math.cos(3 * a + cy)) return true;
  }
  return false;
}

/** The offset from a patch's middle, folded into the tile's nearest repeat. */
function wrap(d: number) {
  return ((((d + TILE / 2) % TILE) + TILE) % TILE) - TILE / 2;
}
