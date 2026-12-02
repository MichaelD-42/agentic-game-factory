// The freed elves' pixel art as character grids (palette in art.ts), and the snowball Aino gives.
// An elf faces out of the screen under a pointed green cap, so she never reads as the Wichtel's side view.

const AINO = [
  "................",
  ".......kk.......",
  "......kwwk......",
  "......kffk......",
  ".....kfffk......",
  ".....kffffk.....",
  "....kffffffk....",
  "...kffffffffk...",
  "..kFFFFFFFFFFk..",
  "..kynnnnnnnnyk..",
  "..kynnknnknnyk..",
  "..kyncnnnncnyk..",
  "..kyykknnkkyyk..",
  "..kykrwwwwrkyk..",
  "..kykrrrrrrkyk..",
  ".knkrrrrrrrrknk.",
  ".kkrrrrrrrrrrkk.",
  "..krrrrrrrrrrk..",
  "...kbbk..kbbk...",
  "...kkkk..kkkk...",
];

const SNOWBALL = ["..kkk..", ".kwwwk.", "kwwwwSk", "kwwwwSk", "kwwSwSk", ".kSSSk.", "..kkk.."];

export function elves(): [string, string[]][] {
  return [
    ["aino", AINO],
    ["snowball", SNOWBALL],
  ];
}
