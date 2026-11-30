// The nutcracker's pixel art as character grids (palette in art.ts): an original wooden toy soldier seen from the
// front, with a tall black hat, a square wooden jaw, a red coat and white trousers.

const GRUMPY = [
  "...kkkk...",
  "..kXXXXk..",
  "..kXyyXk..",
  "..kXXXXk..",
  ".kkkkkkkk.",
  ".kkknnkkk.", // heavy brows
  ".knknnknk.",
  ".knnnnnnk.",
  ".kWWWWWWk.",
  ".kWkkkkWk.", // a clenched jaw
  ".kWWWWWWk.",
  "krrryyrrrk",
  "krRrrrrRrk",
  ".krrrrrrk.",
];
/** A calmed nutcracker's face: brows gone, eyes shut, pink cheeks, the jaw turned up in a smile. */
const CALM: Record<number, string> = {
  5: ".knnnnnnk.",
  6: ".kkknnkkk.",
  7: ".kznnnnzk.",
  8: ".kWkWWkWk.",
  9: ".kWWkkWWk.",
};
const MARCHING = [
  [".kwwkkwwk.", ".kkk..kkk."],
  ["..kwkkwk..", "..kk..kk.."],
];

/** Both marching frames, grumpy and calmed, as [texture key, rows]: `nut-<frame>` and `nut-<frame>-calm`. */
export function nutcrackers(): [string, string[]][] {
  // Hat and coat both turn pink, so a calmed soldier reads at 16 px, not only by its face.
  const calm = GRUMPY.map((row, y) => CALM[y] ?? row.replace(/r/g, "z").replace(/[RX]/g, "Z"));
  return MARCHING.flatMap((legs, frame): [string, string[]][] => [
    [`nut-${frame}`, [...GRUMPY, ...legs]],
    [`nut-${frame}-calm`, [...calm, ...legs]],
  ]);
}
