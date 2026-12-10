// The Frost Grump's pixel art (palette in art.ts): a Humbug grown to 28x44 px with icy fur, a white belly and a striped
// toque, holding a big snowball. He shares the Choirmaster's head and legs; each body row is his left half up to the middle.
import { FACES, HEAD, LEGS, lean, mirror, over, whole } from "./choirs";

const TOQUE = [
  "..............",
  "..............",
  "............kk",
  "...........kww", // the pompom
  "...........kww",
  "..........kkkk",
  "........kkrrrr",
  ".......krrwwrr",
  "......krrrrrrr",
  "....kkwwwwwwww", // the knitted brim
];
const BELLY = [
  "..khhhhhhhhhhh",
  ".khhhhhhhhhhhh",
  ".khhhhhhhhwwww",
  "khhhhhhhwwwwww",
  "khhkhhhwwwwwww",
  "khhkhhhwwwwwww",
  "khhkhhhwwwwwww",
  "khhkhhwwwwwwww",
  "krrkhhwwwwwwww", // a red mitten at his side
  "krrkhhhwwwwwww",
  ".kkhhhhhwwwwww",
  ".kHHhhhhhhwwww",
  "..kHHHHHHHHHHH",
  "...kkkkkkkkkkk",
];
const BALL = [
  "....kkkk....",
  "..kkwwwwkk..",
  ".kwwwwwwwwk.",
  ".kwwwwwwwSk.",
  "kwwwwwwwwwSk",
  "rwwwwwwwwwSr", // his mittens round it
  "rwwwwwwwwSSr",
  "kwwwwwwwSSSk",
  ".kwwwwwSSSk.",
  ".kSwwSSSSSk.",
  "..kkSSSSkk..",
  "....kkkk....",
];
const PAD = 5; // px each side, room to lean and reel
const HELD = { none: -1, chest: 25, up: 0 }; // the row the snowball's top is held at, -1 for none

/** Icy fur: the shared head's and legs' fur turned frost blue. */
const icy = (rows: string[]) => rows.map((row) => row.replace(/h/g, "S").replace(/H/g, "l"));

function pose(face: keyof typeof FACES, legs: number, ball: keyof typeof HELD) {
  const head = HEAD.map((row, y) => FACES[face][y] ?? row);
  const [left, right] = LEGS[legs];
  const body = icy([
    ...whole([...TOQUE, ...head, ...BELLY]),
    ...left.map((row, y) => row + mirror(right[y])),
  ]).map((row) => ".".repeat(PAD) + row + ".".repeat(PAD));
  return HELD[ball] < 0 ? body : over(body, BALL, PAD + 8, HELD[ball]);
}

/** A smiling Frost Grump turns pink, fur and snowball. */
const pink = (rows: string[]) => rows.map((row) => row.replace(/S/g, "z").replace(/l/g, "Z"));

const SLIDE = 4; // px he leans into his slide
const SWAY = 4; // px he reels while dizzy

/** Every frame, under the keys `look` in crowd.ts asks a boss for: `frost-<frame>`. */
export function frost(): [string, string[]][] {
  const march = (["grumpy", "blink", "sing"] as const).flatMap((face) =>
    [0, 1, 2].map((legs): [string, string[]] => [
      `frost-${face === "sing" ? "chomp" : face}-${legs}`,
      pose(face, legs, "none"),
    ]),
  );
  return [
    ...march,
    ["frost-warn-0", pose("grumpy", 0, "chest")], // he heaves the snowball up
    ["frost-warn-1", pose("sing", 0, "up")],
    ["frost-warn-2", pose("grumpy", 0, "chest")],
    ["frost-warn-3", pose("sing", 0, "up")],
    ["frost-lean-0", lean(pose("sing", 1, "none"), SLIDE)],
    ["frost-lean-1", lean(pose("sing", 2, "none"), SLIDE)],
    ["frost-dizzy-0", lean(pose("dizzy", 0, "none"), -SWAY)],
    ["frost-dizzy-1", lean(pose("dizzy", 0, "none"), SWAY)],
    ["frost-calm-0", pink(pose("calm", 0, "none"))],
    ["frost-calm-1", pink(pose("calm", 0, "chest"))],
    ["frost-calm-2", pink(pose("calm", 1, "chest"))],
  ];
}
