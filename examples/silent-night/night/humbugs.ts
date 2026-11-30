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

/** A calmed Humbug's face, inside the outline: eyebrows gone, eyes closed in two happy arcs, the frown turned up. */
const SMILE: Record<number, string> = { 3: "khhkhhhkhk", 4: "hhkhkhkhkh", 6: "hhhkhhhhkH", 7: "hhhhkkkkhH" };

export const VARIANTS = FURS.length * FACES.length * WEAR.length;

/** Every Humbug look in both waddle frames, grumpy and calmed, as [texture key, rows]:
 * `humbug-<variant>-<frame>` and, pink and smiling, `humbug-<variant>-<frame>-calm`. */
export function humbugs(): [string, string[]][] {
  const sprites: [string, string[]][] = [];
  for (let v = 0; v < VARIANTS; v++) {
    const [fur, shade] = FURS[v % FURS.length];
    const face = FACES[Math.floor(v / FURS.length) % FACES.length];
    const wear = WEAR[Math.floor(v / (FURS.length * FACES.length))];
    const grumpy = BODY.map((row, y) => wear[y] ?? face[y] ?? row);
    const calm = grumpy.map((row, y) => (SMILE[y] ? row[0] + SMILE[y] + row[11] : row));
    const tint = (rows: string[], a: string, b: string) =>
      rows.map((row) => row.replace(/h/g, a).replace(/H/g, b));
    WADDLE.forEach((feet, frame) => {
      sprites.push([`humbug-${v}-${frame}`, [...tint(grumpy, fur, shade), ...feet]]);
      sprites.push([`humbug-${v}-${frame}-calm`, [...tint(calm, "z", "Z"), ...feet]]);
    });
  }
  return sprites;
}
