// The ending's pixel art (palette in art.ts): the Humbug King, 48x64 px, grumpy and smiling, Santa and his flying sleigh.
// Item 004's night 5 reuses the King. Big shapes are made from a mask whose edge `outlined` turns into the outline.
import { over, whole } from "./choirs";

/** Every filled pixel next to an empty one, or the grid's edge, becomes outline. */
function outlined(rows: string[]) {
  const empty = (x: number, y: number) => (rows[y]?.[x] ?? ".") === ".";
  return rows.map((row, y) =>
    Array.from(row, (char, x) =>
      char !== "." && (empty(x - 1, y) || empty(x + 1, y) || empty(x, y - 1) || empty(x, y + 1)) ? "k" : char,
    ).join(""),
  );
}

const grid = (w: number, h: number, at: (x: number, y: number) => string) =>
  Array.from({ length: h }, (_, y) => Array.from({ length: w }, (_, x) => at(x, y)).join(""));

const KING_W = 48;
const KING_H = 64;
const MID = (KING_W - 1) / 2;

type Part = [number, number, number, number, string]; // [from x, to x, from y, to y, colour]
const part = (parts: Part[], x: number, y: number) =>
  parts.find(([x0, x1, y0, y1]) => x >= x0 && x <= x1 && y >= y0 && y <= y1)?.[4] ?? ".";

// By distance from his middle: a white glove, an arm, a foot.
const LIMBS: Part[] = [
  [17, 23, 40, 46, "w"],
  [16, 21, 36, 41, "h"],
  [3, 11, 58, 63, "H"],
];

/** His round body, shaded low and on his right, his stubby arms with white gloves, and his feet. */
function kingAt(x: number, y: number) {
  const side = Math.abs(x - MID);
  if (Math.hypot(side / 18, (y + 0.5 - 38) / 23) > 1) return part(LIMBS, side, y);
  return y > 55 || x > 36 ? "H" : "h";
}

const CROWN = whole([
  "..kk......k",
  ".kwSk....kw",
  ".kSSk...kSS",
  ".kSSSk.kSSS",
  "kSSSSSkSSSS",
  "kSSSSSSSSSS",
  "kkkkkkkkkkk",
  "kwlSwlSwlSw", // ice gems
  "kSSSSSSSSSS",
  "kllllllllll",
  "kkkkkkkkkkk",
]); // ice blue, the King's colours

const BROW = ["kkk.......", "kkkkkk....", ".kkkkkkkk.", "....kkkkkk"]; // heavy, down towards his nose
const EYE = [".kkkk.", "kwwwwk", "kwkkwk", ".kkkk."];
const SHUT = ["......", ".kkkk.", "k....k", "......"]; // a happy arc
const NOSE = ["..kk..", ".kHHk.", "kHHhHk", "kHHHHk", ".kkkk."];
const FROWN = ["....kkkkkkkk....", "..kk........kk..", ".k............k."];
const SMILE = [".k............k.", "..kk........kk..", "....kkkkkkkk...."];
const CHEEK = ["ccc"];

const mirrored = (rows: string[]) => rows.map((row) => Array.from(row).reverse().join(""));

/** The King's face on his body: brows, eyes, nose and frown, or once calm, shut eyes, rosy cheeks and a smile. */
function king(calm: boolean) {
  let rows = outlined(grid(KING_W, KING_H, kingAt));
  const face: [string[], number, number][] = calm
    ? [
        [SHUT, 14, 28],
        [SHUT, 28, 28],
        [CHEEK, 13, 33],
        [CHEEK, 32, 33],
        [SMILE, 16, 38],
      ]
    : [
        [BROW, 12, 24],
        [mirrored(BROW), 26, 24],
        [EYE, 14, 28],
        [EYE, 28, 28],
        [FROWN, 16, 38],
      ];
  face.push([NOSE, 21, 31], [CROWN, 13, 6]);
  for (const [paint, x, y] of face) rows = over(rows, paint, x, y);
  return calm ? rows.map((row) => row.replace(/h/g, "z").replace(/H/g, "Z")) : rows;
}

// Santa facing out, each row his left half: a red cap with a white pompom, a rosy face, a white beard, red sleeves
// with hands at his sides, a black belt with a gold buckle and black boots.
const SANTA = [
  "........kk",
  ".......kww",
  "........kk",
  ".......krr",
  "......krrr",
  ".....krrrr",
  "....krrrrr",
  "...kwwwwww",
  "...knnnnnn",
  "...knnkknn",
  "...kcnnnnN",
  "..kwwwwnNN",
  "..kwwwwwwk",
  "..kwwwwwww",
  ".krkwwwwww",
  "krrkwwwwww",
  "krrrkwwwww",
  "kwwrkkwwww",
  "knnkrrkkww",
  ".kk.krrrrr",
  "....kXXXXy",
  "....kwwwww",
  "....kkkkkk",
  "......kXXk",
  ".....kXXXk",
  ".....kkkkk",
];
const LAUGH = { 9: "...knkknkk", 12: "..kwwwwwkR" }; // eyes squeezed shut, mouth open: ho ho ho

// The sleigh's gold scroll's neck, its high back with a gold band, the runners and their struts.
const SLEIGH: Part[] = [
  [5, 10, 6, 9, "y"],
  [50, 61, 2, 2, "y"],
  [50, 61, 1, 5, "r"],
  [2, 62, 17, 19, "y"],
  [2, 2, 16, 16, "y"],
  [15, 16, 16, 16, "y"],
  [31, 32, 16, 16, "y"],
  [47, 48, 16, 16, "y"],
];
const hull = (x: number, y: number) =>
  y >= 6 && y <= 15 && x >= 8 + 2 * Math.max(0, y - 11) && x <= 60 - Math.max(0, y - 13);

/** The sleigh, facing left: a red body with gold trim, a high back, a gold scroll at the front and runners. */
function sleighAt(x: number, y: number) {
  const scroll = Math.hypot(x - 5, y - 5);
  if (y <= 7 && scroll > 2 && scroll < 4.5) return "y";
  const at = part(SLEIGH, x, y);
  if (at !== "." || !hull(x, y)) return at;
  return y === 7 || y === 12 ? "y" : y >= 13 ? "R" : "r";
}

export function kings(): [string, string[]][] {
  return [
    ["king", king(false)],
    ["king-calm", king(true)],
    ["santa", whole(SANTA)],
    ["santa-laugh", whole(SANTA.map((row, y) => LAUGH[y as keyof typeof LAUGH] ?? row))],
    ["sleigh-flying", outlined(grid(64, 20, sleighAt))],
  ];
}
