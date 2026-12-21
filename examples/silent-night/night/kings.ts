// The ending's pixel art (palette in art.ts): the Humbug King, 48x64 px, grumpy and smiling, Santa and his flying sleigh.
// Night 5 reuses the King, with the snow globe in his hand. Big shapes are made from a mask whose edge `outlined` turns into the outline.
import { lean, over, whole } from "./choirs";

/** Every filled pixel next to an empty one, or the grid's edge, becomes outline. */
export function outlined(rows: string[]) {
  const empty = (x: number, y: number) => (rows[y]?.[x] ?? ".") === ".";
  return rows.map((row, y) =>
    Array.from(row, (char, x) =>
      char !== "." && (empty(x - 1, y) || empty(x + 1, y) || empty(x, y - 1) || empty(x, y + 1)) ? "k" : char,
    ).join(""),
  );
}

export const grid = (w: number, h: number, at: (x: number, y: number) => string) =>
  Array.from({ length: h }, (_, y) => Array.from({ length: w }, (_, x) => at(x, y)).join(""));

const KING_W = 48;
const KING_H = 64;
const MID = (KING_W - 1) / 2;

type Part = [number, number, number, number, string]; // [from x, to x, from y, to y, colour]
const part = (parts: Part[], x: number, y: number) =>
  parts.find(([x0, x1, y0, y1]) => x >= x0 && x <= x1 && y >= y0 && y <= y1)?.[4] ?? ".";

// By distance from his middle: a paw, an arm, a foot.
const LIMBS: Part[] = [
  [17, 23, 40, 46, "H"],
  [16, 21, 36, 41, "h"],
  [3, 11, 58, 63, "H"],
];

const LIFT = 2; // px a foot rises as he marches

const SPIKES = 13; // of ragged fur round half his edge, as on his title portrait
const SHAG = 0.13; // how far a spike stands out, of his radius
const TUFT = ["i.i", ".i."]; // a tuft of lit fur
const EAR = [16, 19, 4]; // px from his middle, from his top, its radius: round bear ears

/** His ear at `side` px from his middle: its inside, its fur, or nothing. */
function earAt(side: number, y: number) {
  const [out, top, ear] = EAR;
  const d = Math.hypot(side - out, y - top);
  return d < ear - 2 ? "d" : d < ear ? "H" : "";
}

/** His round furry body, shaded low and on his right, round ears, his stubby arms with dark paws, and his feet; `legs` 1
 * lifts his left foot, 2 his right. */
function kingAt(x: number, y: number, legs = 0) {
  const side = Math.abs(x - MID);
  const lifted = (legs === 1 && x < MID) || (legs === 2 && x > MID);
  const spike = Math.abs((Math.atan2(y - 38, side) / Math.PI) * SPIKES) % 1; // the same on both sides
  if (earAt(side, y)) return earAt(side, y);
  if (Math.hypot(side / 18, (y + 0.5 - 38) / 23) > 1 + SHAG * spike)
    return part(LIMBS, side, y > 52 && lifted ? y + LIFT : y);
  return y > 55 || x > 36 ? "H" : furAt(x, y);
}

/** His fur in the light: tufts in staggered rows. */
function furAt(x: number, y: number) {
  const row = Math.floor(y / 6);
  const lit = TUFT[y % 6]?.[(x + (row % 2) * 5) % 10];
  return lit === "i" ? "i" : "h";
}

const CROWN = whole([
  "..kk......k",
  ".kwSk....kw",
  ".kSSk...kSS",
  ".kSSSk.kSSS",
  "kSSSSSkSSSS",
  "kSSSSSSSSSS",
  "kkkkkkkkkkk",
  "kwSrrSSwrrS", // rubies in ice, as on his portrait
  "kSSRRSSSRRS",
  "kllllllllll",
  "kkkkkkkkkkk",
]); // ice blue, the King's colours

const BROW = ["kkk.......", "kkkkkk....", "kkkkkkkkk.", ".kkkkkkkkk", "....kkkkkk"]; // heavy, down towards his nose
const EYE = [
  "..kkkkkk..",
  ".kEEEEEEk.",
  "kEEEEkkEEk",
  "kEyEEkkEEk",
  "kEEEEkkEEk",
  ".kuEEEEuk.",
  "..kkkkkk..",
]; // big and orange, as on his portrait
const SHUT = ["......", ".kkkk.", "k....k", "......"]; // a happy arc
const NOSE = ["..kk..", ".kHHk.", "kHHhHk", "kHHHHk", ".kkkk."];
const FROWN = [
  ".....kkkkkkkk.....",
  "...kkwRRRRRRwkk...",
  "..kRRwwRRRRwwRRk..",
  ".kRkkkkkkkkkkkkRk.",
  ".kk............kk.",
]; // fangs over the frown
const SMILE = [".k............k.", "..kk........kk..", "....kkkkkkkk...."];
const CHEEK = ["ccc"];

const mirrored = (rows: string[]) => rows.map((row) => Array.from(row).reverse().join(""));

const BLINK = ["..........", "..........", "..........", "kkkkkkkkkk"];
const CHOMP = [
  "...kkkkkkkkkkkk...",
  ".kkRwwRRRRRRwwRkk.",
  "kRRRwRRRRRRRRwRRRk",
  "kRRRRRRRRRRRRRRRRk",
  ".kkRRwRRRRRRwRRkk.",
  "...kkkkkkkkkkkk...",
]; // a roar, fangs showing
const DIZZY = ["EEEEEE", "E....E", "E.EE.E", "EEE..E"]; // eyes spun round
const WOBBLE = ["..kk....kk..kk..", ".k..kkkk..kk..k."];
const FACES = {
  grumpy: [
    [BROW, 11, 22],
    [mirrored(BROW), 27, 22],
    [EYE, 11, 26],
    [mirrored(EYE), 27, 26],
    [FROWN, 15, 37],
  ],
  blink: [
    [BROW, 11, 22],
    [mirrored(BROW), 27, 22],
    [BLINK, 11, 26],
    [BLINK, 27, 26],
    [FROWN, 15, 37],
  ],
  chomp: [
    [BROW, 11, 21],
    [mirrored(BROW), 27, 21],
    [EYE, 11, 26],
    [mirrored(EYE), 27, 26],
    [CHOMP, 15, 37],
  ],
  dizzy: [
    [DIZZY, 14, 28],
    [mirrored(DIZZY), 28, 28],
    [WOBBLE, 16, 38],
  ],
  calm: [
    [SHUT, 14, 28],
    [SHUT, 28, 28],
    [CHEEK, 13, 33],
    [CHEEK, 32, 33],
    [SMILE, 16, 38],
  ],
} satisfies Record<string, [string[], number, number][]>;

// The snow globe in his right hand, small, a tiny Santa inside: his red cap, his face and his white beard.
const GLOBE = [
  "...kkkkk...",
  "..kwSSSSk..",
  ".kwSSrSSSk.",
  "kSSSrrrSSSk",
  "kSSSnnnSSSk",
  "kSSSwwwSSSk",
  ".kSSSwSSSk.",
  "..kwwwwwk..",
  "kkkkkkkkkkk",
  "kTTTTTTTTTk",
  "kkkkkkkkkkk",
];
const GLOBE_X = 0; // px: on his right paw
const GLOBE_Y = 33;

const FUR = { h: "U", H: "V", i: "A", d: "d" }; // grumpy: the title's dark green
const CALM = { h: "z", H: "Z", i: "P", d: "P" }; // and pink

/** The King's face on his body, brows, eyes, nose and frown, or once calm, shut eyes, rosy cheeks and a smile; `legs` and
 * `globe` as his night 5 frames want them. */
function king(face: keyof typeof FACES, legs = 0, globe = false) {
  let rows = outlined(grid(KING_W, KING_H, (x, y) => kingAt(x, y, legs)));
  for (const [paint, x, y] of [...FACES[face], [NOSE, 21, 31], [CROWN, 13, 6]] as [
    string[],
    number,
    number,
  ][])
    rows = over(rows, paint, x, y);
  if (globe) rows = over(rows, GLOBE, GLOBE_X, GLOBE_Y);
  return rows.map((row) =>
    row.replace(/[hHid]/g, (fur) => (face === "calm" ? CALM : FUR)[fur as keyof typeof FUR]),
  );
}

const PAD = 4; // px each side of his night 5 frames, room to lean and reel

/** A night 5 frame, the globe in his hand, padded PAD px and shifted `by` px. */
function frame(face: keyof typeof FACES, legs = 0, by = 0) {
  return king(face, legs, true).map((row) => ".".repeat(PAD + by) + row + ".".repeat(PAD - by));
}

/** Every night 5 frame, under the keys `look` in crowd.ts asks a boss for: `king-<frame>`. */
function court(): [string, string[]][] {
  const march = (["grumpy", "blink", "chomp"] as const).flatMap((face) =>
    [0, 1, 2].map((legs): [string, string[]] => [`king-${face}-${legs}`, frame(face, legs)]),
  );
  return [
    ...march,
    ["king-warn-0", frame("chomp", 1)], // he stomps and roars
    ["king-warn-1", frame("grumpy")],
    ["king-warn-2", frame("chomp", 2)],
    ["king-warn-3", frame("grumpy")],
    ["king-lean-0", lean(frame("chomp", 1), PAD)], // he charges, leaning in
    ["king-lean-1", lean(frame("chomp", 2), PAD)],
    ["king-dizzy-0", frame("dizzy", 0, -1)], // he reels
    ["king-dizzy-1", frame("dizzy", 0, 1)],
    ["king-calm-0", frame("calm")],
    ["king-calm-1", frame("calm", 1)], // a happy hop
    ["king-calm-2", frame("calm", 2)],
  ];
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
export function sleighAt(x: number, y: number) {
  const scroll = Math.hypot(x - 5, y - 5);
  if (y <= 7 && scroll > 2 && scroll < 4.5) return "y";
  const at = part(SLEIGH, x, y);
  if (at !== "." || !hull(x, y)) return at;
  return y === 7 || y === 12 ? "y" : y >= 13 ? "R" : "r";
}

export function kings(): [string, string[]][] {
  return [
    ["king", king("grumpy")],
    ["king-calm", king("calm")],
    ["king-stride-1", king("grumpy", 1)], // the intro's march, before the globe
    ["king-stride-2", king("grumpy", 2)],
    ...court(),
    ["santa", whole(SANTA)],
    ["santa-laugh", whole(SANTA.map((row, y) => LAUGH[y as keyof typeof LAUGH] ?? row))],
    ["sleigh-flying", outlined(grid(64, 20, sleighAt))],
  ];
}
