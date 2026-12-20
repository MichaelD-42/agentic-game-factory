// The Humbugs' pixel art as character grids (palette in art.ts): one round fuzzy grump facing right,
// varied by face and accessory, so a crowd reads as many characters, its fur and scowl by how tough it is. Original, not a Grinch.

import { PINK, SHAPES, armed, coated, type Coat } from "./fur";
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
/** From the mildest to the toughest: its coat, and the rows that replace the face's. */
export const TOUGH: [Coat, Record<number, string>][] = [
  [["h", "H", "i"], {}], // moss green
  [["q", "Q", "I"], {}], // muddy brown
  [["j", "J", "L"], { 3: BROWS }], // grumpy lavender
  [["d", "D", "O"], { 3: BROWS, 6: "khhkkkkkkhHk", 7: "khhkwkwkwkHk" }], // stormy red, baring its teeth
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
  TOUGH.forEach(([coat, scowl], step) =>
    SINGING.forEach((mouth, frame) => {
      const grumpy = BODY.map((row, y) => CAROLER[y as keyof typeof CAROLER] ?? mouth[y] ?? scowl[y] ?? row);
      const calm = BODY.map(
        (row, y) => CAROLER[y as keyof typeof CAROLER] ?? (SMILE[y] ? row[0] + SMILE[y] + row[11] : row),
      );
      sprites.push([`caroler-${step}-${frame}`, coated(swung(grumpy, frame), coat)]);
      sprites.push([`caroler-${step}-${frame}-calm`, coated(cheering(calm, frame), PINK)]);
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
  TOUGH.forEach(([coat, scowl], step) => {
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
      sprites.push([`thrower-${step}-${frame}`, coated([...body(true), ...feet], coat)]);
      sprites.push([`thrower-${step}-${frame}-calm`, coated([...calm, ...feet], PINK)]);
    });
    sprites.push([`thrower-${step}-2`, [...RAISED, ...coated([...body(false), ...WADDLE[0]], coat)]]);
  });
  return sprites;
}

/** An Ice Humbug wears the King's colours: ice-blue fur and his crown as a badge on its head. */
const ICY: Coat = ["S", "l", "w"];
const BADGE = ["....k.k.k...", "....kSwSk..."];

/** Every Ice Humbug in both waddle frames, grumpy and calmed, its scowl by its step of toughness: `ice-humbug-<step>-<frame>`,
 * and `-calm`. */
function iceHumbugs(): [string, string[]][] {
  const sprites: [string, string[]][] = [];
  TOUGH.forEach(([, scowl], step) => {
    const grumpy = [...BADGE, ...BODY.map((row, y) => scowl[y] ?? row)];
    const calm = grumpy.map((row, y) =>
      SMILE[y - BADGE.length] ? row[0] + SMILE[y - BADGE.length] + row[11] : row,
    );
    WADDLE.forEach((feet, frame) => {
      sprites.push([`ice-humbug-${step}-${frame}`, coated([...grumpy, ...feet], ICY)]);
      sprites.push([`ice-humbug-${step}-${frame}-calm`, coated([...calm, ...feet], PINK)]);
    });
  });
  return sprites;
}

// The party's hats: the Wichtel's tall red cap, and the elves' green one, its tip folded over under a bobble.
const CAP = [
  "......kk....",
  ".....krk....",
  "....krrk....",
  "....krrrk...",
  "...krrrrk...",
  "...krrrrrk..",
  "..kRRRRRRRk.",
];
const ELF_HAT = [
  "....kkkk....",
  "...kffffk...",
  "..kkfffffk..",
  ".kyyfffffk..",
  ".kyykffffk..",
  "..kkffffffk.",
  "..kwwwwwwwk.",
];
const inGreen = (row: string) => row.replace(/r/g, "f").replace(/R/g, "r");
const inRed = (row: string) => row.replace(/f/g, "r").replace(/y/g, "w");
const GUEST_HATS = [CAP, ELF_HAT, ELF_HAT.map(inRed), CAP.map(inGreen)];
/** A calmed Humbug at a party, a Wichtel's or an elf's hat in place of its ears: `party-<k>-<frame>`. */
function partiers(): [string, string[]][] {
  const calm = BODY.slice(2).map((row, y) => (SMILE[y + 2] ? row[0] + SMILE[y + 2] + row[11] : row));
  return GUEST_HATS.flatMap((hat, k) => {
    const scarf = calm.map((row, y) => (k % 2 ? (WEAR[2][y + 2] ?? row) : row));
    return WADDLE.map((feet, frame): [string, string[]] => [
      `party-${k}-${frame}`,
      coated(armed([...hat, ...scarf, ...feet], frame * 4, 4 - frame * 4), PINK),
    ]);
  });
}
export const HATS = GUEST_HATS.length;

/** What its face does now and then, as rows that replace the base's: it shouts at the Wichtel close by, and gapes as the last
 * cookie calms it. */
const SHOUT: Record<number, string> = { 6: "khhhkkkkhhHk", 7: "khhkRRRRkhHk", 8: ".khhkkkkhHk." };
const GAPE: Record<number, string> = {
  3: ".khwwhhwwhk.",
  4: "khhwkhhwkhhk",
  6: "khhhhkkhhhHk",
  7: "khhhkRRkhhHk",
  8: ".khhhkkhhHk.",
};

/** Its arms swung against its feet, and both up in joy. */
const swung = (rows: string[], frame: number, shape = SHAPES[0]) =>
  armed(shape([...rows, ...WADDLE[frame]]), frame ? -1 : 1, frame ? 1 : -1);
const cheering = (rows: string[], frame: number, shape = SHAPES[0]) =>
  armed(shape([...rows, ...WADDLE[frame]]), 2 + frame, 3 - frame);

/** Every Humbug look in both waddle frames, as [texture key, rows]: `humbug-<look>-<step of toughness>-<frame>`, the same with
 * `-blink` and `-shout`, pink and smiling with `-calm`, and `humbug-<look>-<step>-gape`; every Ice Humbug, and the party's guests. */
export function humbugs(): [string, string[]][] {
  const sprites: [string, string[]][] = [];
  for (let v = 0; v < LOOKS * STEPS; v++) {
    const [coat, scowl] = TOUGH[v % STEPS];
    const look = Math.floor(v / STEPS);
    const face = FACES[look % FACES.length];
    const wear = WEAR[Math.floor(look / FACES.length)];
    const shape = SHAPES[(look + Math.floor(look / FACES.length)) % SHAPES.length]; // every face in every shape
    const key = `humbug-${look}-${v % STEPS}`;
    const grumpy = BODY.map((row, y) => wear[y] ?? scowl[y] ?? face[y] ?? row);
    const calm = grumpy.map((row, y) => SANTA[y] ?? (SMILE[y] ? row[0] + SMILE[y] + row[11] : row)); // off it waddles in Santa's hat
    const acted = (rows: Record<number, string>) => grumpy.map((row, y) => wear[y] ?? rows[y] ?? row);
    const blink = grumpy.map((row, y) => (y === 4 ? row.replace(/w/g, "k") : row));
    WADDLE.forEach((_, frame) => {
      sprites.push([`${key}-${frame}`, coated(swung(grumpy, frame, shape), coat)]);
      sprites.push([`${key}-${frame}-blink`, coated(swung(blink, frame, shape), coat)]);
      sprites.push([`${key}-${frame}-shout`, coated(swung(acted(SHOUT), frame, shape), coat)]);
      sprites.push([`${key}-${frame}-calm`, coated(cheering(calm, frame, shape), PINK)]);
    });
    sprites.push([`${key}-gape`, coated(cheering(acted(GAPE), 0, shape), PINK)]);
  }
  return [...sprites, ...iceHumbugs(), ...partiers()];
}
