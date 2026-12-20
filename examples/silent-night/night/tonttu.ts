// The Wichtel's pixel art as character grids (palette in art.ts), a Finnish tonttu: a tall red cap, under its brim a face with
// an eye, a rosy cheek and a round nose poking out, a bushy beard, a grey wool tunic, red mittens and felt boots. His frames
// are put together from a cap, a face, arms and legs, seen from the side (facing right), the front and the back.

type View = "side" | "front" | "back";

const TOP = "................";
/** The cap by view; walking, its tip trails behind him, higher and lower by turns. */
const CAPS: Record<"still" | "low" | "high" | "front" | "frontLeft" | "frontRight", string[]> = {
  still: [
    TOP,
    ".........kk.....",
    "........kek.....",
    ".......kerk.....",
    "......kerrk.....",
    "......kerrrk....",
    ".....kerrrRk....",
    ".....kerrrrRk...",
    "....kerrrrrRk...",
    "...kRRRRRRRRRk..",
  ],
  low: [
    TOP,
    TOP,
    "....kkkk........",
    "...kerrrkk......",
    "...kkkerrrk.....",
    "......kerrrk....",
    ".....kerrrRk....",
    ".....kerrrrRk...",
    "....kerrrrrRk...",
    "...kRRRRRRRRRk..",
  ],
  high: [
    TOP,
    "....kkk.........",
    "...kerrk........",
    "....kkerkk......",
    "......kerrk.....",
    "......kerrrk....",
    ".....kerrrRk....",
    ".....kerrrrRk...",
    "....kerrrrrRk...",
    "...kRRRRRRRRRk..",
  ],
  front: [
    TOP,
    ".......kk.......",
    "......kerk......",
    "......kerk......",
    ".....kerrRk.....",
    ".....kerrRk.....",
    "....kerrrrRk....",
    "....kerrrrRk....",
    "...kerrrrrrRk...",
    "..kRRRRRRRRRRk..",
  ],
  frontLeft: [
    TOP,
    "....kkk.........",
    "...kerrkk.......",
    "....kkerrk......",
    ".....kerrRk.....",
    ".....kerrRk.....",
    "....kerrrrRk....",
    "....kerrrrRk....",
    "...kerrrrrrRk...",
    "..kRRRRRRRRRRk..",
  ],
  frontRight: [
    TOP,
    ".........kkk....",
    ".......kkrrRk...",
    "......kerrkk....",
    ".....kerrRk.....",
    ".....kerrRk.....",
    "....kerrrrRk....",
    "....kerrrrRk....",
    "...kerrrrrrRk...",
    "..kRRRRRRRRRRk..",
  ],
};
/** Under the brim: two rows of face and the beard's first. */
const FACES: Record<View, string[]> = {
  side: ["...kwnnnnnknnk..", "...kwwnnnnncnNk.", "...kwwwwwwwwwk.."],
  front: ["..kwnknnnnknwk..", "..kwncnNNncnwk..", "..kwwwwNNwwwwk.."],
  back: ["..kwwwwwwwwwwk..", "..kxwwwwwwwwxk..", "...kxwxwwxwxk..."],
};
/** The tunic with the beard over it, without arms. */
const TUNICS: Record<View, string[]> = {
  side: ["...gwwwwwwwwwg..", "...gwwwwwwwwxg..", "....gwwwwwwxg...", "....ggxwwwxgg...", "....kGGGGGGk...."],
  front: ["...wwwwwwwwwww..", "...gwwwwwwwwxg..", "....wwwwwwwxg...", "....gxwwwwxgg...", "....kGGGGGGk...."],
  back: ["...vggggggggg...", "...vgggggggggg..", "....vgggggggg...", "....ttttttttt...", "....kGGGGGGk...."],
};
/** Both arms by pose, over the tunic's five rows: their mittens level, the left or the right one swung up, or the right thrown up. */
const ARMS = {
  level: ["..k..........k..", ".kvg........ggk.", "krrk........krrk", "krrk........krrk", ".kk..........kk."],
  left: [".kk..........k..", "krrv........ggk.", "krrk........krrk", ".kkk........krrk", ".............kk."],
  right: ["..k..........kk.", ".kvg........grrk", "krrk........krrk", "krrk........kkk.", ".kk............."],
  thrown: [
    "..k..........gk.",
    ".kvg.........k..",
    "krrk........k...",
    "krrk........k...",
    ".kk.............",
  ],
};
const RAISED: Record<number, string> = {
  7: ".............kk.",
  8: "............krrk",
  9: ".............rrk",
  10: ".............kgk",
  11: "..............gk",
  12: ".............kgk",
}; // the thrown arm beside his head, by the frame's row
/** Four steps each: a stride, the feet together, the other stride, together again; the far boot is darker. */
const LEGS: Record<View, string[][]> = {
  side: [
    ["..kbbk....kBBk..", "..kkk......kkk.."],
    ["....kbbkBBk.....", "....kkkkkkk....."],
    ["..kBBk....kbbk..", "..kkk......kkk.."],
    ["....kBBkbbk.....", "....kkkkkkk....."],
  ],
  front: [
    ["...kbbk..kkkk...", "...kkkk........."],
    ["...kbbk..kbbk...", "...kkkk..kkkk..."],
    ["...kkkk..kbbk...", ".........kkkk..."],
    ["...kbbk..kbbk...", "...kkkk..kkkk..."],
  ],
  back: [
    ["...kbbk..kBBk...", "...kkkk..kkkk..."],
    ["...kbbk..kbbk...", "...kkkk..kkkk..."],
    ["...kBBk..kbbk...", "...kkkk..kkkk..."],
    ["...kbbk..kbbk...", "...kkkk..kkkk..."],
  ],
};
const STANDS = ["...kbbk..kbbk...", "...kkkk..kkkk..."];
const SWING = ["left", "level", "right", "level"] as const;
const TIPS = {
  side: ["low", "high", "low", "high"],
  front: ["frontLeft", "front", "frontRight", "front"],
  back: ["frontLeft", "front", "frontRight", "front"],
} as const;

/** The upper row's pixels over the lower's. */
const over = (lower: string, upper = "") =>
  Array.from(lower, (char, x) => ((upper[x] ?? ".") === "." ? char : upper[x])).join("");

/** One frame: cap, face, tunic and arms, legs. */
function frame(view: View, cap: keyof typeof CAPS, arms: keyof typeof ARMS, legs: string[]) {
  const body = TUNICS[view].map((row, y) => over(row, ARMS[arms][y]));
  const rows = [...CAPS[cap], ...FACES[view], ...body, ...legs];
  return arms === "thrown" ? rows.map((row, y) => over(row, RAISED[y])) : rows;
}

const HEAD = 13; // rows down to the beard's first
/** Bent under the present: his head a pixel lower and, from the side, one ahead. */
const bent = (rows: string[], view: View) => [
  TOP,
  ...rows.slice(0, HEAD - 1).map((row) => (view === "side" ? `.${row.slice(0, -1)}` : row)),
  ...rows.slice(HEAD),
];

/** Every frame: `wichtel-idle`, `-bob`, `-blink` and `-stride`, and walking `wichtel-<view>-<step>`, each also with `-throw` and
 * with `-carry`. */
export function tonttu(): [string, string[]][] {
  const idle = frame("side", "still", "level", STANDS);
  const walks = (["side", "front", "back"] as const).flatMap((view) =>
    LEGS[view].flatMap((legs, step): [string, string[]][] => {
      const key = `wichtel-${view}-${step}`;
      const walk = frame(view, TIPS[view][step], SWING[step], legs);
      return [
        [key, walk],
        [`${key}-throw`, frame(view, TIPS[view][step], "thrown", legs)],
        [`${key}-carry`, bent(walk, view)],
      ];
    }),
  );
  return [
    ["wichtel-idle", idle],
    ["wichtel-throw", frame("side", "still", "thrown", STANDS)],
    ["wichtel-bob", [...idle.slice(1, HEAD), ...idle.slice(HEAD - 1)]], // the head one pixel up, the beard stretched under it
    ["wichtel-blink", idle.map((row, y) => (y === 10 ? row.replace("nkn", "nNn") : row))],
    ["wichtel-stride", frame("side", "low", "left", LEGS.side[0])],
    ...walks,
  ];
}
