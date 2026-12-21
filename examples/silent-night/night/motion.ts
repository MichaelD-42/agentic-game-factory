// The background props' extra frames, made from their own grids: `<key>~1` and `<key>~2` beside the still one (alive.ts plays them).
import { SPRITES, kindOf } from "./scenery";
import { FOX } from "./animals";
import { SEALS } from "./seals";
import { TREES, woods } from "./woods";

/** Each row moved `by(y)` px along; what leaves the grid is cut off. */
const shifted = (rows: string[], by: (y: number) => number) =>
  rows.map((row, y) => {
    const d = by(y);
    return d < 0 ? row.slice(-d) + ".".repeat(-d) : ".".repeat(d) + row.slice(0, row.length - d);
  });

const LICKS = [0, 1, 0, -1]; // px a flame's rows waver, one after the other
/** How row `y` of a prop moves in its frame to one side (1) or the other (-1). */
const MOVES: Record<string, (y: number, side: number) => number> = {
  campfire: (y, side) => (y < 8 ? side * LICKS[y % 4] : 0),
  brazier: (y, side) => (y < 6 ? side * LICKS[y % 4] : 0),
  candles: (y, side) => (y < 4 ? side : 0),
  banner: (y, side) => (y > 7 && y < 16 ? side : 0), // the cloth, not its pole
  lamp: (y, side) => (y > 2 && y < 12 ? side : 0), // the lantern on its hook
  penguin: (y, side) => (y < 12 ? side : 0), // it rocks over its feet
};

/** A fir's top leans, the more the higher up. */
const lean = (rows: string[], side: number) =>
  shifted(rows, (y) => side * (y < rows.length * 0.25 ? 2 : y < rows.length * 0.6 ? 1 : 0));

const firs = new Set(TREES);

/** Whether a prop has the frames to move. */
export const moves = (key: string) =>
  firs.has(key) || kindOf(key) in MOVES || ["seal", "fox", "snowman"].includes(kindOf(key));

const HAT = 4; // rows of a snowman's hat, the first the empty one round the drawing
/** A snowman lifts its hat. */
const tipped = (rows: string[]) => [
  ...rows.slice(0, HAT),
  ".".repeat(rows[0].length),
  ".....kkkkk......",
  ...rows.slice(HAT),
];

/** Its hat knocked off. */
const bare = (rows: string[]) => {
  const none = ".".repeat(rows[0].length);
  return [none, none, none, ".....kkkkk......", ...rows.slice(HAT)];
};
const hat = (rows: string[]) => rows.slice(1, HAT).map((row) => row.slice(3, 12));

export function motion(): [string, string[]][] {
  const both = (key: string, frame: (side: number) => string[]): [string, string[]][] => [
    [`${key}~1`, frame(1)],
    [`${key}~2`, frame(-1)],
  ];
  return [
    ...woods().flatMap(([key, rows]) => (firs.has(key) ? both(key, (side) => lean(rows, side)) : [])),
    ...Object.entries(SPRITES).flatMap(([key, rows]) => {
      const move = MOVES[kindOf(key)] as (typeof MOVES)[string] | undefined;
      return move ? both(key, (side) => shifted(rows, (y) => move(y, side))) : [];
    }),
    ...Object.entries(SPRITES).flatMap(([key, rows]): [string, string[]][] =>
      kindOf(key) === "snowman"
        ? [
            [`${key}~1`, tipped(rows)],
            [`${key}~2`, bare(rows)],
            [`${key}~3`, hat(rows)],
          ]
        : [],
    ),
    ...Object.entries(FOX).filter(([key]) => key.includes("~")),
    ...Object.entries(SEALS).filter(([key]) => key.includes("~")),
  ];
}
