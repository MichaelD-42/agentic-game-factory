// The festive looks' pixel art as character grids (palette in art.ts); nothing here changes a rule of the night.

import { golden } from "./golden";

import { young } from "./animals";
import { wears } from "./wear";

const ROBIN = [
  "..kkk...",
  ".kbbbk..",
  ".kbkbuk.",
  "kbbrrk..",
  "kbrrrk..",
  ".kwwk...",
  "..kk....",
  "..k.k...",
];
const ROBIN_HOP = [
  "..kkk...",
  ".kbbbk..",
  ".kbkbuk.",
  "kbbrrkk.",
  "kbrrrbbk",
  ".kwwkkk.",
  "..kk....",
  "........",
];
const SNOWMEN = [
  [".kkkkk.", "kwwwwSk", "kwwwwSk", ".kkkkk."],
  ["..kkk..", ".kwwSk.", ".kkkkk.", "kwwwwSk", "kwwwwSk", ".kkkkk."],
  ["..rrr..", "..kkk..", ".kwkwk.", ".kwuSk.", ".krrrk.", "kwwwwSk", "kwwwwSk", ".kkkkk."],
];
/** Santa's hat on a calmed grump: rows 0 to 2 of its body. */
export const SANTA: Record<number, string> = { 0: "....kkrkww..", 1: "..krrrrrkk..", 2: ".kwwwwwwwwk." };
const TANGLE = ["r...y...a...", ".llll.llll..", "...y...z...r", "..llll.llll.", "a...r...y..."]; // fairy lights round a grump
// Santa's sleigh behind two reindeer, a silhouette flying right
const FLIGHT = [
  ".....................k.k....k.k.",
  ".k.kk.................kkk....kkk",
  ".kkkkk..k.......kkkkkkk.kkkkkkk.",
  ".kkkkkkkkkkkkkkkkkkkkk..kkkkk...",
  "..kkkkkkk.......k...k..k...k....",
  ".kkkkkkkkk.....k...k..k...k.....",
];
const GINGERBREAD = [
  "............kkkk..",
  "........kk..kwwk..",
  ".......kwwk.kuuk..",
  "......kwwwwkkuuk..",
  ".....kwwrwwwkuuk..",
  "....kwwwwwwwwkuk..",
  "...kwwzwwwwawwkk..",
  "..kwwwwwwywwwwwk..",
  ".kwkwwkwwkwwkwwwk.",
  ".kkukkukkukkukkkk.",
  "..kuuuuuuuuuuuuk..",
  "..kuwwwuuuuwwwuk..",
  "..kuwywukkuwywuk..",
  "..kuwwwkCCkwwwuk..",
  "..kuuuukCCkuuuuk..",
  "..kruzukCykuaurk..",
  "..kuuuukCCkuuuuk..",
  "..kkkkkkkkkkkkkk..",
];
const STOCKING = [".kkkk..", "kwwwwk.", "kwwwwk.", ".krrk..", ".krrk..", ".krrkk.", ".krrrrk", "..kkkk."];
const BAUBLE = [".k.", "krk", ".k."];

/** A string of fairy lights for a tree `w` by `h`, every other bulb lit by turns: three garlands as wide as its tiers. */
function bulbs(w: number, h: number, blink: number) {
  const grid = Array.from({ length: h }, () => Array.from({ length: w }, () => "."));
  for (let tier = 0; tier < 3; tier++) {
    const half = ((tier + 1) / 3) * (w / 2 - 1) * 0.7;
    const row = ((tier + 0.72) * h) / 3.4;
    for (let x = Math.ceil(w / 2 - half), k = tier; x < w / 2 + half; x += w > 12 ? 4 : 3, k++) {
      const sag = Math.round(1.5 * (1 - ((x - w / 2) / half) ** 2));
      const lit = (k + blink) % 2 ? "ryaz"[k % 4] : "y";
      const at = grid[Math.round(row) + sag];
      at[x] = lit;
      if (w > 12) at[x + 1] = lit; // two px on a fir, or they vanish on its snow
    }
  }
  return grid.map((row) => row.join(""));
}

// The hidden ornaments, one a night: a straw goat, a gingerbread heart, an ice star, a tin drum, a golden crown.
const TREASURES = [
  [
    ".k...k...",
    "kuk.kyk..",
    "kuykyuk..",
    ".kyyuykk.",
    "..kyyyyuk",
    "..krrrryk",
    "..kykkkyk",
    "..kuk.kuk",
    "..kkk.kkk",
  ],
  [
    "..kk.kk..",
    ".kuukuuk.",
    "kuwuuuwuk",
    "kuuwuwuuk",
    "kuuuwuuuk",
    ".kuuuuuk.",
    "..kuruk..",
    "...kuk...",
    "....k....",
  ],
  [
    "....k....",
    "...kwk...",
    ".kkkSkkk.",
    ".kwSwSwk.",
    "kwSwzwSwk",
    ".kwSwSwk.",
    ".kkkSkkk.",
    "...kwk...",
    "....k....",
  ],
  [
    ".k.....k.",
    "kuk...kuk",
    ".kukkkuk.",
    "..kuuuk..",
    ".kkkkkkk.",
    "kyyyyyyyk",
    "krwrwrwrk",
    "kyyyyyyyk",
    ".kkkkkkk.",
  ],
  [
    "....k....",
    "...krk...",
    "k..kyk..k",
    "yk.kyk.ky",
    "kykyyykyk",
    "kyyyuyyyk",
    "kyryzyryk",
    "kuuuuuuuk",
    ".kkkkkkk.",
  ],
];
export const GINGER = GINGERBREAD;
export const trims = (): [string, string[]][] => [
  ["robin", ROBIN],
  ["robin-hop", ROBIN_HOP],
  ...SNOWMEN.map((rows, k): [string, string[]] => [`tiny-snowman-${k}`, rows]),
  ...TREASURES.map((rows, k): [string, string[]] => [`treasure-${k}`, rows]),
  ["tangle", TANGLE],
  ["flight", FLIGHT],
  ["stocking", STOCKING],
  ...["r", "y", "a", "z", "S"].map((c, k): [string, string[]] => [
    `ornament-${k}`,
    BAUBLE.map((row) => row.replace("r", c)),
  ]),
  ...[0, 1].flatMap((blink): [string, string[]][] => [
    [`bulbs-fir-${blink}`, bulbs(32, 44, blink)],
    [`bulbs-fir-mid-${blink}`, bulbs(22, 30, blink)],
    [`bulbs-sapling-${blink}`, bulbs(12, 14, blink)],
  ]),
];

/** These and the golden finds. */
const HEART = [".kk.kk.", "kzwkzzk", "kzzzzzk", ".kzzzk.", "..kzk..", "...k..."]; // up from a grump as it smiles
const CHILD = [
  "...kk...",
  "..kaak..",
  ".kaaaak.",
  ".kwwwwk.",
  ".kNkNkk.",
  ".kNNNNk.",
  ".krrrrk.",
  "kNrrrrNk",
  ".krrrrk.",
  "..kkkk..",
]; // who lives in a delivered house, in a bobble hat
const WAVING = [...CHILD.slice(0, 5), "kkNNNNkk", "kNrrrrNk", ".krrrrk.", ...CHILD.slice(8)]; // both arms up

const TEDDY = [
  ".kk.kk.",
  "kuukuuk",
  "kuuuuuk",
  "kukukuk",
  "kuwkwuk",
  ".kuuuk.",
  "kuuuuuk",
  "kuwwwuk",
  "kuuuuuk",
  ".kk.kk.",
];
const YAWN = ["kkkkkkk", "kwwwwwk", "kkkkwkk", "..kwk..", "kkwkkkk", "kwwwwwk", "kkkkkkk"];
const PUZZLED = [
  ".kkkkk.",
  "kyyyyyk",
  "kykkkyk",
  ".k.kkyk",
  "..kyyk.",
  "..kykk.",
  "..kkk..",
  "..kyk..",
  "..kkk..",
];

export const festive = (): [string, string[]][] => [
  ...golden(),
  ...trims(),
  ["heart", HEART],
  ["child-0", CHILD],
  ["child-1", WAVING],
  ["teddy", TEDDY],
  ["yawn", YAWN],
  ["puzzled", PUZZLED],
  ...young(),
  ...wears(),
];
