// The Choirmaster's pixel art (palette in art.ts): a Humbug grown to 28x44 px, in a top hat, a scarf and a black tailcoat,
// conducting with a baton in his right hand. Each body row is his left half up to the middle; `whole` mirrors it.
// The baton arm is painted over the mirrored body, so the grid is padded by ARM px on both sides and his feet stay centred.

const HAT = [
  "..............",
  "........kkkkkk",
  ".......kXXXXXX",
  ".......kXXXXXX",
  ".......kXXXXXX",
  ".......kXXXXXX",
  ".......krrrrrr", // the band
  ".......kXXXXXX",
  "....kkkkkkkkkk",
  "...kXXXXXXXXXX", // the brim
];
export const HEAD = [
  "...kkhkkhkhkhk",
  "..khhhhhhhhhhh",
  ".khhhhhhhhhhhh",
  ".khhkkkhhhhhhh",
  ".khhhhkkkhhhhh", // brows slanting down to the middle
  ".khhhhwwkhhhhh",
  "khhhhhwkkhhhhh",
  "khhhhhhhhhhhhh",
  "khhhhhhhhhkkkk", // the frown
  "khhhhhhhhkhhhh",
  "khhhhhhhhhhhhh",
  ".khhhhhhhhhhhh",
  ".kHHHHHHHHHHHH",
  "..kkHHHHHHHHHH",
];
/** Rows that replace the head's, by the face he makes. */
export const FACES: Record<"grumpy" | "blink" | "sing" | "dizzy" | "calm", Record<number, string>> = {
  grumpy: {},
  blink: { 5: ".khhhhhhhhhhhh", 6: "khhhhkkkkhhhhh" },
  sing: { 8: "khhhhhhhhhhkkk", 9: "khhhhhhhhhkRRR", 10: "khhhhhhhhhhkkk" }, // a wide open mouth
  dizzy: {
    3: ".khhhhhhhhhhhh",
    4: ".khhhkkkkhhhhh",
    5: ".khhhkwwkhhhhh",
    6: "khhhhkkkkhhhhh",
    8: "khhhhhhhhhhkkk",
    9: "khhhhhhhhhkRRR",
    10: "khhhhhhhhhhkkk",
  },
  calm: {
    3: ".khhhhhhhhhhhh",
    4: ".khhhhhhhhhhhh",
    5: ".khhhhkkkhhhhh",
    6: "khhhhkhhhkhhhh",
    8: "khhhhhhhhkhhhh",
    9: "khhhhhhhhhkkkk",
  },
};
const COAT = [
  "..krrrrwrrrwrr", // the scarf
  ".krrrrwrrrwrrr",
  ".kXXXrrkXXXXww",
  "kXXXXrrkXXXXww",
  "kXXXXkkkXXXXwk",
  "kXXXXXXXXXXXww",
  "kXXXXXXXXXXXww",
  "kXXXXXXXXXXXwk",
  "kXXXXXXXXXXXww",
  ".kXXXXXXXXXXww",
  ".kXXXXXXXXXXXX",
  "..kXXXXkXXXXXX", // his tails
  "..kXXXk.kXXXXX",
  "...kkk...kkkkk",
];
const LEG = [
  "........kHHk..",
  "........kHHk..",
  "........kHHk..",
  ".......kbbbk..",
  "......kbbbbk..",
  "......kkkkkk..",
];
const LIFTED = [...LEG.slice(2), ".".repeat(14), ".".repeat(14)];
export const LEGS = [
  [LEG, LEG],
  [LIFTED, LEG],
  [LEG, LIFTED],
];
const ARM = 12; // px of padding each side, room for the baton held out
const SHOULDER = HAT.length + HEAD.length + 2; // the row his arm hangs from
// His right arm and baton, painted from the shoulder's outer edge (x 0 is the body's right outline).
const DOWN = [
  "kk....",
  "Xk....",
  "XXk...",
  "XXk...",
  "XXk...",
  "hhk...",
  "hhhk..",
  "kkWk..",
  "..kWk.",
  "...kwk",
  "....k.",
];
const UP = [
  "....kk",
  "...kwk",
  "...kWk",
  "..kWk.",
  ".khhk.",
  ".khhk.",
  "kXXk..",
  "kXXk..",
  "kXXk..",
  "kXXk..",
  "kXXk..",
  "kXXk..",
  "kXXk..",
  "kXXk..",
  "kXXk..",
  "kXXk..",
  "kXk...",
  "kk....",
];
const UP_WAG = UP.map((row, y) => (y < 4 ? ["..kk..", ".kwk..", ".kWk..", "..kWk."][y] : row)); // the baton tip wags
const OUT = ["kkkkkk..", "XXXXXhhk", "XXXXXhhkkkk.", "kkkkkkkkWWwk", "......kkkkk."];
const OUT_DOWN = ["kkkkkk..", "XXXXXhhk", "XXXXXhhkk...", "kkkkkkkWWk..", "......kkWwk.", ".......kkk.."];

export const mirror = (row: string) => Array.from(row).reverse().join("");
export const whole = (rows: string[]) => rows.map((row) => row + mirror(row));
const pad = (rows: string[]) => rows.map((row) => ".".repeat(ARM) + row + ".".repeat(ARM));

/** `rows` with `paint` laid over from (x, y), its "." clear. */
export function over(rows: string[], paint: string[], x: number, y: number) {
  return rows.map((row, r) => {
    const top = paint[r - y];
    if (!top) return row;
    return Array.from(row, (char, c) => (top[c - x] && top[c - x] !== "." ? top[c - x] : char)).join("");
  });
}

/** The rows sheared `by` px at the top, so his feet stay where he stands. */
export function lean(rows: string[], by: number) {
  return rows.map((row, y) => {
    const at = Math.round((by * (rows.length - 1 - y)) / rows.length);
    return at > 0 ? ".".repeat(at) + row.slice(0, row.length - at) : row.slice(-at) + ".".repeat(-at);
  });
}

type Arm = "down" | "up" | "wag" | "out" | "beat";
const ARMS: Record<Arm, [string[], number]> = {
  down: [DOWN, SHOULDER],
  up: [UP, SHOULDER - UP.length + 1],
  wag: [UP_WAG, SHOULDER - UP.length + 1],
  out: [OUT, SHOULDER - 1],
  beat: [OUT_DOWN, SHOULDER - 1],
};

function pose(face: keyof typeof FACES, legs: number, arm: Arm) {
  const head = HEAD.map((row, y) => FACES[face][y] ?? row);
  const [left, right] = LEGS[legs];
  const body = pad([...whole([...HAT, ...head, ...COAT]), ...left.map((row, y) => row + mirror(right[y]))]);
  const [paint, y] = ARMS[arm];
  return over(body, paint, ARM + 27, y);
}

/** A smiling Choirmaster turns pink, fur and coat. */
const pink = (rows: string[]) => rows.map((row) => row.replace(/h/g, "z").replace(/[HX]/g, "Z"));

const SWAY = 4; // px he reels while dizzy

/** Every frame, under the keys `look` in crowd.ts asks a boss for: `choir-<frame>`. */
export function choir(): [string, string[]][] {
  const march = (["grumpy", "blink", "sing"] as const).flatMap((face) =>
    [0, 1, 2].map((legs): [string, string[]] => [
      `choir-${face === "sing" ? "chomp" : face}-${legs}`,
      pose(face, legs, "down"),
    ]),
  );
  return [
    ...march,
    ["choir-warn-0", pose("grumpy", 0, "up")],
    ["choir-warn-1", pose("sing", 0, "wag")],
    ["choir-warn-2", pose("grumpy", 0, "up")],
    ["choir-warn-3", pose("sing", 0, "wag")],
    ["choir-lean-0", pose("sing", 1, "out")],
    ["choir-lean-1", pose("sing", 2, "beat")],
    ["choir-dizzy-0", lean(pose("dizzy", 0, "down"), -SWAY)],
    ["choir-dizzy-1", lean(pose("dizzy", 0, "down"), SWAY)],
    ["choir-calm-0", pink(pose("calm", 0, "down"))],
    ["choir-calm-1", pink(pose("calm", 0, "up"))],
    ["choir-calm-2", pink(pose("calm", 1, "wag"))],
  ];
}

/** One note of his fan, and the one that floats over a singing caroler. */
export const NOTE = ["..kkk", "..kwk", "..kk.", "..k..", "kkk..", "kwk..", "kkk.."];
