// The Humbugs' pixel art as character grids (palette in art.ts): one round fuzzy grump facing right,
// varied by fur, face and accessory, so a crowd reads as many characters. Original, not a Grinch.

const BODY = [
  "...k.kk.k...",
  "..khkhhkhk..",
  ".khhhhhhhhk.",
  ".khkkhhhkkk.",
  "khhhwkhhwkhk",
  "khhhhhhhhhHk",
  "khhhhkkkkhHk",
  "khhhkhhhhkHk",
  ".khhhhhhhHk.",
  "..kHHHHHHk..",
];
const WADDLE = [
  ["..kk...kk...", "..kk...kk..."],
  ["...kk...kk..", "...kk...kk.."],
];

/** Fur colour: the body's h and H swapped for another pair. */
const FURS = [
  ["h", "H"], // moss green
  ["j", "J"], // grumpy lavender
  ["q", "Q"], // muddy brown
];
/** Faces as rows that replace the base's eyes (row 4) and mouth (rows 6 and 7). */
const FACES: Record<number, string>[] = [
  {}, // the frown
  { 4: "khhhkkhhkkhk", 6: "khhhhhhhhhHk", 7: "khhhkkkkhhHk" }, // squinting, mouth a flat line
  { 6: "khhhkhkhkhHk", 7: "khhhhkhkhhHk" }, // a wobbly grumble
];
/** Accessories as rows that replace the base's rows. */
const WEAR: Record<number, string>[] = [
  {}, // none
  { 0: "....kwwk....", 1: "..krrrrrrk..", 2: ".kwwwwwwwwk." }, // a bobble hat
  { 8: ".krwrwrwrwk." }, // a striped scarf
  { 0: "...kRRRRk...", 1: "..kRhhhhRk..", 4: "rhhhwkhhwkhr", 5: "rhhhhhhhhhHr" }, // earmuffs
];

export const VARIANTS = FURS.length * FACES.length * WEAR.length;

/** Every Humbug look in both waddle frames, as [texture key, rows]: `humbug-<variant>-<frame>`. */
export function humbugs(): [string, string[]][] {
  const sprites: [string, string[]][] = [];
  for (let v = 0; v < VARIANTS; v++) {
    const [fur, shade] = FURS[v % FURS.length];
    const face = FACES[Math.floor(v / FURS.length) % FACES.length];
    const wear = WEAR[Math.floor(v / (FURS.length * FACES.length))];
    const rows = BODY.map((row, y) => (wear[y] ?? face[y] ?? row).replace(/h/g, fur).replace(/H/g, shade));
    WADDLE.forEach((feet, frame) => sprites.push([`humbug-${v}-${frame}`, [...rows, ...feet]]));
  }
  return sprites;
}
