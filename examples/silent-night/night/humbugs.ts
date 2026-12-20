// The Humbugs' pixel art as character grids (palette in art.ts): one round fuzzy grump facing right,
// varied by face and accessory, so a crowd reads as many characters, its fur and scowl by how tough it is. Original, not a Grinch.

import { SANTA } from "./trims";

export const BODY = [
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
export const WADDLE = [
  ["..kk...kk...", "..kk...kk..."],
  ["...kk...kk..", "...kk...kk.."],
];

const BROWS = ".kkkkkhkkkk."; // row 3: one thick scowl
/** From the mildest to the toughest: the fur the body's h and H are swapped for, and the rows that replace the face's. */
export const TOUGH: [string, string, Record<number, string>][] = [
  ["h", "H", {}], // moss green
  ["q", "Q", {}], // muddy brown
  ["j", "J", { 3: BROWS }], // grumpy lavender
  ["d", "D", { 3: BROWS, 6: "khhkkkkkkhHk", 7: "khhkwkwkwkHk" }], // stormy red, baring its teeth
];
export const STEPS = TOUGH.length;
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
export const SMILE: Record<number, string> = {
  3: "khhkhhhkhk",
  4: "hhkhkhkhkh",
  6: "hhhkhhhhkH",
  7: "hhhhkkkkhH",
};

export const LOOKS = FACES.length * WEAR.length;

/** A caroler: a Humbug in a green bobble hat and a striped scarf, singing; its two frames open and round the mouth. */
const CAROLER = { 0: "....kwwk....", 1: "..kffffffk..", 2: ".kwwwwwwwwk.", 9: "..krwrwrwk.." };
const SINGING: Record<number, string>[] = [
  { 6: "khhhhkkkhhHk", 7: "khhhkRRRkhHk", 8: ".khhhkkkhhk." },
  { 6: "khhhhhkkhhHk", 7: "khhhhkRRkhHk", 8: ".khhhhkkhHk." },
];

/** Every caroler in both frames, grumpy and calmed, by its step of toughness: `caroler-<step>-<frame>`, and `-calm`. */
export function carolers(): [string, string[]][] {
  const sprites: [string, string[]][] = [];
  TOUGH.forEach(([fur, shade, scowl], step) =>
    SINGING.forEach((mouth, frame) => {
      const grumpy = BODY.map((row, y) => CAROLER[y as keyof typeof CAROLER] ?? mouth[y] ?? scowl[y] ?? row);
      const calm = BODY.map(
        (row, y) => CAROLER[y as keyof typeof CAROLER] ?? (SMILE[y] ? row[0] + SMILE[y] + row[11] : row),
      );
      const tint = (rows: string[], a: string, b: string) =>
        rows.map((row) => row.replace(/h/g, a).replace(/H/g, b));
      sprites.push([`caroler-${step}-${frame}`, [...tint(grumpy, fur, shade), ...WADDLE[frame]]]);
      sprites.push([`caroler-${step}-${frame}-calm`, [...tint(calm, "z", "Z"), ...WADDLE[frame]]]);
    }),
  );
  return sprites;
}

/** A snowball grump: a Humbug in a blue bobble toque, a snowball in his hand; his third frame holds it up to throw. */
const TOQUE = { 0: "....kwwk....", 1: "..kllllllk..", 2: ".kwlwlwlwlk." };
const HAND = { 6: "khhhhkkkkkwk", 7: "khhhkhhhhkwk" };
const RAISED = ["........kkk.", ".......kwwwk", ".......kwwSk", "........kkk."];

/** Every snowball grump, grumpy and calmed, by its step of toughness: `thrower-<step>-<frame>`, frame 2 winding up, and `-calm`. */
export function throwers(): [string, string[]][] {
  const sprites: [string, string[]][] = [];
  TOUGH.forEach(([fur, shade, scowl], step) => {
    const tint = (rows: string[], a: string, b: string) =>
      rows.map((row) => row.replace(/h/g, a).replace(/H/g, b));
    const body = (hand: boolean) =>
      BODY.map(
        (row, y) =>
          TOQUE[y as keyof typeof TOQUE] ??
          (hand ? HAND[y as keyof typeof HAND] : undefined) ??
          scowl[y] ??
          row,
      );
    const calm = BODY.map(
      (row, y) => TOQUE[y as keyof typeof TOQUE] ?? (SMILE[y] ? row[0] + SMILE[y] + row[11] : row),
    );
    WADDLE.forEach((feet, frame) => {
      sprites.push([`thrower-${step}-${frame}`, [...tint(body(true), fur, shade), ...feet]]);
      sprites.push([`thrower-${step}-${frame}-calm`, [...tint(calm, "z", "Z"), ...feet]]);
    });
    sprites.push([`thrower-${step}-2`, [...RAISED, ...tint(body(false), fur, shade), ...WADDLE[0]]]);
  });
  return sprites;
}

/** An Ice Humbug wears the King's colours: ice-blue fur and his crown as a badge on its head. */
const BADGE = ["....k.k.k...", "....kSwSk..."];

/** Every Ice Humbug in both waddle frames, grumpy and calmed, its scowl by its step of toughness: `ice-humbug-<step>-<frame>`,
 * and `-calm`. */
function iceHumbugs(): [string, string[]][] {
  const sprites: [string, string[]][] = [];
  TOUGH.forEach(([, , scowl], step) => {
    const grumpy = [...BADGE, ...BODY.map((row, y) => scowl[y] ?? row)];
    const calm = grumpy.map((row, y) =>
      SMILE[y - BADGE.length] ? row[0] + SMILE[y - BADGE.length] + row[11] : row,
    );
    const tint = (rows: string[], a: string, b: string) =>
      rows.map((row, y) => (y < BADGE.length ? row : row.replace(/h/g, a).replace(/H/g, b)));
    WADDLE.forEach((feet, frame) => {
      sprites.push([`ice-humbug-${step}-${frame}`, [...tint(grumpy, "S", "l"), ...feet]]);
      sprites.push([`ice-humbug-${step}-${frame}-calm`, [...tint(calm, "z", "Z"), ...feet]]);
    });
  });
  return sprites;
}

/** Every Humbug look in both waddle frames, grumpy and calmed, as [texture key, rows]:
 * `humbug-<look>-<step of toughness>-<frame>` and, pink and smiling, the same with `-calm`; and every Ice Humbug. */
export function humbugs(): [string, string[]][] {
  const sprites: [string, string[]][] = [];
  for (let v = 0; v < LOOKS * STEPS; v++) {
    const [fur, shade, scowl] = TOUGH[v % STEPS];
    const look = Math.floor(v / STEPS);
    const face = FACES[look % FACES.length];
    const wear = WEAR[Math.floor(look / FACES.length)];
    const grumpy = BODY.map((row, y) => wear[y] ?? scowl[y] ?? face[y] ?? row);
    const calm = grumpy.map((row, y) => SANTA[y] ?? (SMILE[y] ? row[0] + SMILE[y] + row[11] : row)); // off it waddles in Santa's hat
    const tint = (rows: string[], a: string, b: string) =>
      rows.map((row) => row.replace(/h/g, a).replace(/H/g, b));
    WADDLE.forEach((feet, frame) => {
      sprites.push([`humbug-${look}-${v % STEPS}-${frame}`, [...tint(grumpy, fur, shade), ...feet]]);
      sprites.push([`humbug-${look}-${v % STEPS}-${frame}-calm`, [...tint(calm, "z", "Z"), ...feet]]);
    });
  }
  return [...sprites, ...iceHumbugs()];
}
