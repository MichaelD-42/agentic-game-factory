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

/** A soldier's marching frames, grumpy and calmed, as [texture key, rows]: `<key>-<frame>` and `<key>-<frame>-calm`. */
function soldier(
  key: string,
  body: string[],
  face: Record<number, string>,
  legs: string[][],
): [string, string[]][] {
  // Hat and coat both turn pink, so a calmed soldier reads at 16 px, not only by its face.
  const calm = body.map((row, y) => face[y] ?? row.replace(/r/g, "z").replace(/[RX]/g, "Z"));
  return legs.flatMap((feet, frame): [string, string[]][] => [
    [`${key}-${frame}`, [...body, ...feet]],
    [`${key}-${frame}-calm`, [...calm, ...feet]],
  ]);
}

// The same soldier from the side, facing right: marching sideways he strides instead of sliding.
const SIDE = [
  "...kkkk...",
  "..kXXXXk..",
  "..kXXXyk..",
  "..kXXXXk..",
  ".kkkkkkkk.",
  "..knnkkkk.", // a heavy brow
  "..knnnkwk.",
  "..knnnnnNk",
  "..kWWWWWk.",
  "..kWWkkkk.", // a clenched jaw
  "..kWWWWWk.",
  "..krrrrrk.",
  "..krRRryk.",
  "..krRrrrk.",
];
const SIDE_CALM: Record<number, string> = {
  5: "..knnnnnk.",
  6: "..knnkkkk.",
  7: "..knnznnNk",
  9: "..kWkWWkk.",
  10: "..kWWkkWk.",
};
const STRIDING = [
  ["..kwwkwwk.", ".kkk..kkk."],
  ["...kwwk...", "...kkkk..."],
];

export function nutcrackers() {
  const guard = (rows: string[]) => rows.map((row) => row.replace(/r/g, "X").replace(/R/g, "k")); // the late night's tougher soldiers wear black
  return [
    ...soldier("nut", GRUMPY, CALM, MARCHING),
    ...soldier("nut-side", SIDE, SIDE_CALM, STRIDING),
    ...soldier("guard", guard(GRUMPY), CALM, MARCHING),
    ...soldier("guard-side", guard(SIDE), SIDE_CALM, STRIDING),
  ];
}

// The Grumpy General: the same toy soldier at twice the size, a gold badge on his hat, a white moustache, gold epaulettes and belt.
const GENERAL = [
  "......kkkkkk......",
  ".....kXXXXXXk.....",
  "....kXXXXXXXXk....",
  "....kXXXyyXXXk....",
  "....kXXyyyyXXk....",
  "....kXXXyyXXXk....",
  "....kXXXXXXXXk....",
  "...kkkkkkkkkkkk...",
  "...knnnnnnnnnnk...",
  "...kkkknnnnkkkk...", // heavy brows
  "...knkwknnkwknk...",
  "...knnnnNNnnnnk...",
  "...kwwwwnnwwwwk...", // moustache
  "...kWWWWWWWWWWk...",
  "...kWkkkkkkkkWk...", // a clenched jaw
  "...kWWWWWWWWWWk...",
  "..kkkkkkkkkkkkkk..",
  ".kyyyrrrrrrrryyyk.",
  "kyyrrrrryyrrrrryyk",
  "krRrrrrryyrrrrrRrk",
  "krRrrrrrrrrrrrrRrk",
  "krRwwwwwyywwwwwRrk",
  "knRrrrrryyrrrrrRnk",
  ".kkrrrrrrrrrrrrkk.",
  "...kwwwwwwwwwwk...",
  "...kwwwwkkwwwwk...",
];
/** Pacified: brows gone, eyes shut, pink cheeks and a smile. */
const GENERAL_CALM: Record<number, string> = {
  9: "...knnnnnnnnnnk...",
  10: "...knkkknnkkknk...",
  11: "...kznnnNNnnnzk...",
  14: "...kWkWWWWWWkWk...",
  15: "...kWWkkkkkkWWk...",
};
/** Dizzy while open: wide eyes, brows up, jaw dropped. */
const GENERAL_DIZZY: Record<number, string> = {
  8: "...knkkknnkkknk...",
  9: "...knnnnnnnnnnk...",
  10: "...knwkwnnwkwnk...",
  14: "...kWkCCCCCCkWk...",
};
const GENERAL_LEGS = [
  ["...kwwwk..kwwwk...", "...kXXXk..kXXXk...", "..kXXXXk..kXXXXk..", "..kkkkkk..kkkkkk.."],
  ["....kwwk..kwwwk...", "....kXXk..kXXXk...", "...kXXXk..kXXXXk..", "...kkkkk..kkkkkk.."],
];

const LEAN = 7; // px his hat leads his boots as he charges

/** The rows sheared to the right, the top the most. */
function lean(rows: string[]) {
  return rows.map((row, y) => {
    const by = Math.round((LEAN * (rows.length - 1 - y)) / rows.length);
    return ".".repeat(LEAN + by) + row + ".".repeat(LEAN - by); // padded on both sides, so his boots stay where he stands
  });
}

/** The General's marching frames as a soldier's, `general-0-dizzy` standing, and `general-<frame>-lean` charging right. */
export function general(): [string, string[]][] {
  const dizzy = GENERAL.map((row, y) => GENERAL_DIZZY[y] ?? row);
  return [
    ...soldier("general", GENERAL, GENERAL_CALM, GENERAL_LEGS),
    ["general-0-dizzy", [...dizzy, ...GENERAL_LEGS[0]]],
    ...GENERAL_LEGS.map((legs, frame): [string, string[]] => [
      `general-${frame}-lean`,
      lean([...GENERAL, ...legs]),
    ]),
  ];
}
