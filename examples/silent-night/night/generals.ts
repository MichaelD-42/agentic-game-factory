// The Grumpy General's pixel art (palette in art.ts): an original wooden nutcracker more than twice the Wichtel's height, with a red
// plume, a gold badge, a hinged jaw and gold epaulettes. Each row is his left half up to the middle; `whole` mirrors it.

const HAT = [
  "............kk",
  "...........krr",
  "...........krr",
  "..........kkrr", // the plume
  ".......kkkkkkk",
  "......kXXXXXXX",
  "......kXXXXXXX",
  "......kXXXXyyy",
  "......kXXXyyww",
  "......kXXXXyyy",
  "......kXXXXXyy",
  "......kyyyyyyy",
  ".....kkkkkkkkk",
  "....kkXXXXXXXX",
];
const FACE = [
  "......kkkknnnn", // brows slanting down to the nose
  "......knkkkknn",
  "......knwwkknn",
  "......knwwkkNN",
  "......kcnnnnNN",
  "......kwwwwwwn", // moustache
  ".....kwwwwwwww",
];
const JAW = ["......kWWWWWWW", "......kkkkkkkk", "......kwkwkwkw", "......kWWWWWWW", "......kkkkkkkk"];
/** Rows that replace the face's and the jaw's, by the face he makes. */
const FACES: Record<"grumpy" | "blink" | "chomp" | "dizzy" | "calm" | "happy", Record<number, string>> = {
  grumpy: {},
  blink: { 2: "......knnnnnnn", 3: "......knkkknNN" },
  chomp: { 7: "......kwkwkwkw", 8: "......kCCCCCCC", 9: "......kCCCCCCC", 10: "......kwkwkwkw" }, // the jaw drops open
  dizzy: {
    0: "......knkkkknn",
    1: "......kkwwwwkn",
    2: "......kkwkkwkn",
    3: "......kkwwwwkN",
    4: "......knkkkkNN",
    8: "......kCCCCCCC",
    9: "......kCCCCCCC",
  },
  calm: {
    0: "......knnnnnnn",
    1: "......knnnnnnn",
    2: "......knkkkknn", // eyes shut in two happy arcs
    3: "......kknnnkNN",
    4: "......kzznnnNN",
    8: "......kWkWWWWW",
    9: "......kWWkkkkk",
  },
  happy: {
    0: "......knnnnnnn",
    1: "......knkkkknn",
    2: "......knwwkknn",
    3: "......knwwkkNN",
    4: "......kzznnnNN",
    8: "......kCCCCCCC", // laughing
    9: "......kWkCCCCC",
  },
};
const COAT = [
  "...kkkkrrrrrry",
  "..kyyyykrrrryy",
  ".kyyyyyykrrrry",
  ".kkyyyykrrrwyy",
  ".krRkkkrrrrrry",
  ".krrRkrrrrrwyy",
  ".krrRkrrrrrrry",
  ".krrRkwwwwwwyy", // belt
  ".knnnkrrrrrrry",
  "..kkkkrrrrrrrr",
  ".....kRRRRRRRR",
];
/** The coat's right half without its hanging arm, and the raised one, over the outer columns of the rows beside his jaw. */
const WAVING = [
  ".kyyykkrrrrrry",
  ".kyyyyykrrrryy",
  "..kyyyykrrrrry",
  "...kkkkkrrrwyy",
  ...COAT.slice(4).map((row) => `.....${row.slice(5)}`),
].map((row) => row.replace(/^(\.{5})[^k]/, "$1k"));
const ARM = [".kkk.", "knnnk", "knnnk", "kzzZk", "kzzZk", "kzzZk", "kyyyk"];
const LEG = [
  "......kwwwwwwk",
  "......kwwwwwk.",
  "......kwwwwwk.",
  "......kXXXXXk.",
  "......kXXXXXk.",
  ".....kXXXXXXk.",
  ".....kkkkkkkk.",
];
const UP = 2; // px a marching boot lifts
const LIFTED = [...LEG.slice(UP), ...Array.from({ length: UP }, () => ".".repeat(14))];
/** Left leg and right leg: both down, the left up, the right up. */
const LEGS = [
  [LEG, LEG],
  [LIFTED, LEG],
  [LEG, LIFTED],
];

const LEAN = 10; // px his plume leads his boots as he charges
const SWAY = 4; // px it sways while he reels

const mirror = (row: string) => Array.from(row).reverse().join("");
const whole = (rows: string[], right = rows) => rows.map((row, y) => row + mirror(right[y]));

/** The rows sheared towards `by` px at the top, left for a negative one; padded on both sides, so his boots stay where he stands. */
function lean(rows: string[], by: number) {
  return rows.map((row, y) => {
    const at = Math.round((by * (rows.length - 1 - y)) / rows.length);
    return ".".repeat(LEAN + at) + row + ".".repeat(LEAN - at);
  });
}

export function pose(face: keyof typeof FACES, legs: number, waves = false) {
  const head = [...FACE, ...JAW].map((row, y) => FACES[face][y] ?? row);
  const [left, right] = LEGS[legs];
  const beside = head.length - ARM.length; // the first row of his head the raised arm reaches
  const armed = waves ? head.map((row, y) => (y < beside ? row : ARM[y - beside] + row.slice(5))) : head;
  return [
    ...whole([...HAT, ...head], [...HAT, ...armed]),
    ...whole(COAT, waves ? WAVING : COAT),
    ...whole(left, right),
  ];
}

/** A smiling General turns pink, hat and coat. */
export const pink = (rows: string[]) =>
  rows.map((row, y) =>
    y < HAT.length || y >= HAT.length + FACE.length + JAW.length
      ? row.replace(/r/g, "z").replace(/[RX]/g, "Z")
      : row,
  );

export function general(): [string, string[]][] {
  const march = (["grumpy", "blink", "chomp"] as const).flatMap((face) =>
    LEGS.map((_, legs): [string, string[]] => [`general-${face}-${legs}`, pose(face, legs)]),
  );
  return [
    ...march,
    ["general-warn-0", pose("chomp", 1)], // he stomps before a charge
    ["general-warn-1", pose("grumpy", 0)],
    ["general-warn-2", pose("chomp", 2)],
    ["general-warn-3", pose("grumpy", 0)],
    ["general-lean-0", lean(pose("chomp", 1), LEAN)],
    ["general-lean-1", lean(pose("chomp", 2), LEAN)],
    ["general-dizzy-0", lean(pose("dizzy", 0), -SWAY)],
    ["general-dizzy-1", lean(pose("dizzy", 0), SWAY)],
    ["general-calm-0", pink(pose("calm", 0))],
    ["general-calm-1", pink(pose("happy", 0, true))],
    ["general-calm-2", pink(pose("happy", 1, true))],
  ];
}
