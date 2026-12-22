// The festive looks' pixel art as character grids (palette in art.ts); nothing here changes a rule of the night.

const BAUBLE = [".k.", "krk", ".k."];

export const trims = () =>
  ["r", "y", "a", "b", "z", "S", "g", "u", "L"].map((c, k): [string, string[]] => [
    `ornament-${k}`,
    BAUBLE.map((row) => row.replace("r", c)),
  ]);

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

export const festive = (): [string, string[]][] => [...trims(), ["yawn", YAWN], ["puzzled", PUZZLED]];
