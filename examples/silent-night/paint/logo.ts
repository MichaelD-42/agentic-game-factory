import { type At, Layer, hex, part, pick, ramp, rnd, view } from "./brush";

const FLY = [
  ".....kk.............................................",
  "....kkkk...........................k.k.......k.k....",
  "k...kkkkk.kkk.......................kkk.......kkk...",
  "kk.kkkkkkkkkkk.......................kkkk......kkkk.",
  ".kkkkkkkkkkkkkk.k.k.k.k.k.k..kkkkkkkkkk..kkkkkkkk...",
  "..kkkkkkkkkkkk..............kkkkkkkkkk..kkkkkkkk....",
  "...k......k................kk.kk...k.k.kk.kk..k.k...",
  "kkkkkkkkkkkkkk............k...k....k..k...k..k..k...",
];

export const sleigh = (b: Layer, x: number, y: number) =>
  part(
    b,
    (l) =>
      FLY.forEach((r, j) =>
        r.split("").forEach((c, i) => c === "k" && l.dot(x + i, y + j - i / 9, hex("1b2440"))),
      ),
    null,
  );
const FONT: Record<string, string[]> = {
  A: [".###.", "#...#", "#...#", "#####", "#...#", "#...#", "#...#"],
  C: [".####", "#....", "#....", "#....", "#....", "#....", ".####"],
  S: [".####", "#....", "#....", ".###.", "....#", "....#", "####."],
  I: ["###", ".#.", ".#.", ".#.", ".#.", ".#.", "###"],
  L: ["#....", "#....", "#....", "#....", "#....", "#....", "#####"],
  E: ["#####", "#....", "#....", "####.", "#....", "#....", "#####"],
  N: ["#...#", "##..#", "##..#", "#.#.#", "#..##", "#..##", "#...#"],
  T: ["#####", "..#..", "..#..", "..#..", "..#..", "..#..", "..#.."],
  G: [".####", "#....", "#....", "#..##", "#...#", "#...#", ".####"],
  H: ["#...#", "#...#", "#...#", "#####", "#...#", "#...#", "#...#"],
};

/** Runs `paint` on every device pixel `on` covers. */
const each = (on: Layer, paint: (x: number, y: number) => void) => {
  for (view.dy = 0; view.dy < view.h; view.dy++)
    for (view.dx = 0; view.dx < view.w; view.dx++) if (on.at(view.dx, view.dy) >= 0) paint(view.dx, view.dy);
};
function letters(text: string, [x0, y0]: At, z: number) {
  const on = new Layer();
  let x = x0;
  for (const ch of text) {
    FONT[ch].forEach((r, j) =>
      r
        .split("")
        .forEach((c, i) => c === "#" && on.box(x + i * z, y0 + j * z, x + i * z + z, y0 + j * z + z, 1)),
    );
    x += (FONT[ch][0].length + 1) * z + 1;
  }
  return on;
}

/** A word of the logo: red letters on a dark block, snow lying on them and dripping. */
export function word(b: Layer, text: string, [x0, y0]: At, z: number) {
  const on = letters(text, [x0, y0], z);
  const deep = new Layer(),
    face = new Layer(),
    D = Math.round(3 * view.z),
    one = Math.round(view.z);
  each(on, (x, y) => {
    for (let d = 1; d <= D; d++) deep.dev(x + d, y + d, hex(d > D / 2 ? "3f1014" : "6a1a1e"));
  });
  deep.outline();
  b.over(deep);
  each(on, (x, y) => {
    const t = (y / view.z - view.oy - y0) / (7 * z);
    const shaded = on.at(x + 1, y) < 0 || on.at(x, y + 1) < 0;
    const body = shaded ? hex("8f2a25") : pick(ramp("a8302c c8423b e4685c f59a7a"), 0.85 - t * 0.85);
    face.dev(x, y, on.at(x - 1, y) < 0 ? hex("ff9c80") : body);
  });
  each(on, (x, y) => {
    if (on.at(x, y - 1) >= 0) return;
    const q = x / view.z,
      drip = Math.round((2.2 + Math.sin(q * 1.15 + y) * 1.1 + Math.sin(q * 0.43) * 0.9) * view.z);
    for (let k = -one; k < drip; k++) face.dev(x, y + k, hex(k < drip - one ? "ffffff" : "b7c9e2"));
  });
  face.outline();
  b.over(face);
}

export const flakes = (b: Layer, n: number) => {
  for (let i = 0; i < n; i++)
    b.dot(rnd() * 320, rnd() * 180, hex(i % 3 ? "eef4f8" : "cfdded"), i % 8 ? 1 : 2);
};
