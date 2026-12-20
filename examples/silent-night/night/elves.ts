// The story's pixel art as character grids (palette in art.ts): the freed elves, the snowball Aino gives,
// and the Humbug King's snow globe from the intro.
// An elf faces out of the screen under a pointed green cap, so she never reads as the Wichtel's side view.
import { moves } from "./steps";
import { trinkets } from "./trinkets";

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

// Eetu: a bell on his cap's tip, brown hair, a green tunic with a belt of bells and a bell in each hand.
const EETU = [
  "......kk........",
  ".....kyyk.......",
  "......kffk......",
  "......kffk......",
  ".....kfffk......",
  ".....kffffk.....",
  "....kffffffk....",
  "...kffffffffk...",
  "..kFFFFFFFFFFk..",
  "..kqnnnnnnnnqk..",
  "..kqnnknnknnqk..",
  "..kqncnnnncnqk..",
  "...knnnkknnnk...",
  "...kknnnnnnkk...",
  "..kffkkkkkkffk..",
  ".kykfffffffkyk..",
  "kyyykyykyykyyyk.",
  ".kkkfffffffkkk..",
  "...kbbk..kbbk...",
  "...kkkk..kkkk...",
];

// Lumi: an icy cap tip, white hair, a blue scarf and a pale blue tunic, frost on her boots.
const LUMI = [
  "................",
  ".......kk.......",
  "......kSSk......",
  "......kffk......",
  ".....kfffk......",
  ".....kffffk.....",
  "....kffffffk....",
  "...kffffffffk...",
  "..kFFFFFFFFFFk..",
  "..kwnnnnnnnnwk..",
  "..kwnnknnknnwk..",
  "..kwncnnnncnwk..",
  "..kwwknnnnkwwk..",
  "...kllllllllk...",
  "..kSklllllllSk..",
  ".knkSSSSSSSSknk.",
  ".kkSSSSSSSSSSkk.",
  "..kSSSSSSSSSSk..",
  "...kwbk..kbwk...",
  "...kkkk..kkkk...",
];

// Tähti, the star: a gold star on her cap's tip, brown hair, a red tunic with white buttons, the toymaker's.
const TAHTI = [
  "......kyk.......",
  ".....kyyyk......",
  "......kfk.......",
  "......kffk......",
  ".....kfffk......",
  ".....kffffk.....",
  "....kffffffk....",
  "...kffffffffk...",
  "..kFFFFFFFFFFk..",
  "..kqnnnnnnnnqk..",
  "..kqnnknnknnqk..",
  "..kqncnnnncnqk..",
  "...knnnkknnnk...",
  "...kknnnnnnkk...",
  "..krrkkkkkkrrk..",
  ".knkrrrwrrrrknk.",
  ".kkrrrrwrrrrrkk.",
  "..krrrrrrrrrrk..",
  "...kbbk..kbbk...",
  "...kkkk..kkkk...",
];

// Her wind-up toy soldier, a key in its back: it walks to a grump and pops. The card's icon too.
const TOY = [
  "...kkkk.",
  "...kXXk.",
  "..kkkkkk",
  "..knkknk",
  "..knnnnk",
  "..kWWWWk",
  "kkkrrrrk",
  "kyyryyrk",
  "kkkrrrrk",
  "...kwwk.",
  "...kkkk.",
];

// The Clockwork Colonel's cork, flying from his cannon.
const CORK = [".kkk.", "kWWWk", "kWTWk", "kWWWk", ".kkk."];

// Her icicle, pointing the way it flies: the card's icon too.
const ICICLE = ["kkkkk......", "kwwwSkkkk..", "kSwwwwSSlkk", "kSSSSllkk..", "kkkkk......"];

// The jingle bells' card and ring: a gold bell with a clapper.
const BELL = ["...kk...", "..kyyk..", ".kyywyk.", ".kyywyk.", "kyyyyyyk", "kkkkkkkk", "...kk..."];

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

const TRAPPED = [
  "...ff...",
  "..ffff..",
  ".FFFFFF.",
  ".ynkkny.",
  ".ynnnny.",
  "..rrrr..",
  ".rrrrrr.",
  ".rrrrrr.",
]; // an elf, small enough for the glass
const IN_X = 6; // px into the globe she stands
const IN_Y = 7;

const SANTA = [
  "..krrk..",
  ".krrrrk.",
  ".wwwwww.",
  ".nknnkn.",
  ".wwNNww.",
  "rwwwwwwr",
  "rrwwwwrr",
  ".rrkkrr.",
]; // Santa, trapped in the Humbug King's globe

/** The globe with an elf, or Santa, inside. */
function trap(trapped = TRAPPED) {
  return globe().map((row, y) =>
    Array.from(row, (char, x) => {
      const elf = trapped[y - IN_Y]?.[x - IN_X] ?? ".";
      return elf === "." ? char : elf;
    }).join(""),
  );
}

// The ice shield Lumi holds ready, over her head.
const SHIELD = [
  "kkkkkkkkk",
  "kwSSSSSlk",
  "kSwSSSSlk",
  "kSSwSSllk",
  "kSSSwSllk",
  ".kSSSllk.",
  "..kSllk..",
  "...klk...",
  "....k....",
];

export function elves(): [string, string[]][] {
  return [
    ["aino", AINO],
    ["eetu", EETU],
    ["lumi", LUMI],
    ["icicle", ICICLE],
    ["tahti", TAHTI],
    ["toy", TOY],
    ["cork", CORK],
    ["bell", BELL],
    ["snowball", SNOWBALL],
    ["shield", SHIELD],
    ["globe", globe()],
    ["globe-elf", trap()],
    ["globe-santa", trap(SANTA)],
    ...moves("aino", AINO, "r"),
    ...moves("eetu", EETU, "f", "y"),
    ...moves("lumi", LUMI, "S"),
    ...moves("tahti", TAHTI, "r"),
    ...trinkets(), // the Workshop's gifts beside the elves'
  ];
}
