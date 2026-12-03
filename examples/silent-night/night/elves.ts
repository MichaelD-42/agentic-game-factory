// The story's pixel art as character grids (palette in art.ts): the freed elves, the snowball Aino gives,
// and the Humbug King's crown and snow globe from the intro.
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

const SNOWBALL = [
  "...kkkkk...",
  "..kwwwwwk..",
  ".kwwwwwwwk.",
  "kwwwwwwwwwk",
  "kwwwwwwwwSk",
  "kwwwwwwwwSk",
  "kwwwwwwwSSk",
  "kwwwwwwSSSk",
  ".kSwwSSSSk.",
  "..kSSSSSk..",
  "...kkkkk...",
];

const CROWN = ["k..kk..k", "kykyykyk", "kyyyyyyk", "kyryyryk", "kkkkkkkk"]; // the Humbug King's, red stones in gold
const GLASS = 20; // px: the globe's glass, a circle
const BASE = ["..kkkkkkkkkkkkkkkk..", ".kttttttttttttttttk.", ".kTTTTTTTTTTTTTTTTk.", "..kkkkkkkkkkkkkkkk.."];

/** The snow globe: an outlined glass ball, clear inside so what it traps shows through, a glint, snow at the bottom and a wooden base. */
function globe() {
  const c = (GLASS - 1) / 2;
  const rows: string[] = [];
  for (let y = 0; y < GLASS; y++) {
    let row = "";
    for (let x = 0; x < GLASS; x++) {
      const d = Math.hypot(x - c, y - c);
      const glint = d > 5.5 && d < 7 && x < c - 2 && y < c - 2;
      row +=
        Math.abs(d - 9) < 0.7 ? "k" : Math.abs(d - 8) < 0.6 ? "S" : glint ? "w" : d < 8 && y > 14 ? "s" : ".";
    }
    rows.push(row);
  }
  return [...rows, ...BASE];
}

export function elves(): [string, string[]][] {
  return [
    ["aino", AINO],
    ["snowball", SNOWBALL],
    ["crown", CROWN],
    ["globe", globe()],
  ];
}
