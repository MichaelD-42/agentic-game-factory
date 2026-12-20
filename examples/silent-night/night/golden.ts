// The finds' pixel art as character grids (palette in art.ts): the golden grump with Santa's sack on his back, the sack, and
// the great bell.
const FUR = ["y", "u"]; // golden, and its shade
const SMILING = ["z", "Z"];

/** A round grump 20 px wide, its scowl or its smile, and its feet. */
function grump([fur, shade]: string[], calm: boolean, frame: number) {
  const face = calm
    ? [".kkk..kkk.", "k...kk...k", "..........", "..........", ".k......k.", "..kkkkkk.."]
    : ["kkk....kkk", "..kkkkkk..", ".wk....wk.", ".kk....kk.", "..kkkkkk..", ".k......k."];
  const body = [
    "......k.kkkk.k......",
    ".....kfkffffkfk.....",
    "....kffffffffffk....",
    "...kffffffffffffk...",
    "..kffffffffffffffk..",
    ".kffffffffffffffffk.",
    ".kffffffffffffffffk.",
    "kffffffffffffffffssk",
    "kffffffffffffffffssk",
    "kffffffffffffffffssk",
    "kffffffffffffffffssk",
    ".kffffffffffffffssk.",
    ".kffffffffffffffssk.",
    "..kffffffffffffssk..",
    "...kfffffffffsssk...",
    "....kkssssssssk.....",
    "......kkkkkkkk......",
  ].map((row, y) => {
    const line = face[y - 5];
    if (!line) return row;
    return row
      .split("")
      .map((c, x) => (x >= 6 && x < 16 && line[x - 6] !== "." ? line[x - 6] : c))
      .join("");
  });
  const feet = frame === 0 ? "....kkk.....kkk....." : ".....kkk.....kkk....";
  return [...body, feet, feet].map((row) => row.replace(/f/g, fur).replace(/s/g, shade));
}

const SACK = [
  "......kk..kk....",
  ".....krrkkrrk...",
  "......krrrrk....",
  ".....kyyyyyyk...",
  "......krrrrk....",
  "....kkrrrrrrkk..",
  "...krrrrrrrrrRk.",
  "..krrrwrrrrrrrRk",
  "..krrwrrrrrrrrRk",
  "..krrwrrrrrrrrRk",
  "..krrrrrrrrrrrRk",
  "..krrrrrrrrrrRRk",
  "...krrrrrrrrRRk.",
  "....kkkkkkkkkk..",
];

const GREAT_BELL = [
  "......krrk......",
  ".....krkkrk.....",
  "....kfrrrrfk....",
  "...kffkyykffk...",
  "....kkyyyykk....",
  "....kywyyyuk....",
  "...kywyyyyyuk...",
  "...kywyyyyyuk...",
  "...kywyyyyyuk...",
  "..kyywyyyyyyuk..",
  "..kyyyyyyyyyuk..",
  ".kyyyyyyyyyyyuk.",
  ".kuuuuuuuuuuuuk.",
  "..kkkkkWWkkkkk..",
  "......kWWk......",
  ".......kk.......",
];

export function golden(): [string, string[]][] {
  return [
    ["golden-0", grump(FUR, false, 0)],
    ["golden-1", grump(FUR, false, 1)],
    ["golden-0-calm", grump(SMILING, true, 0)],
    ["golden-1-calm", grump(SMILING, true, 1)],
    ["sack", SACK],
    ["great-bell", GREAT_BELL],
  ];
}
