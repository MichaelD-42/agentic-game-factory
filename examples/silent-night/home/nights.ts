/** The road to Santa, a sign each on the night map: [name, where]. */
export const NIGHTS: [string, string][] = [
  ["Night 1", "The woods"],
  ["Night 2", "The village"],
  ["Night 3", "The lake"],
  ["Night 4", "The factory"],
  ["Night 5", "The castle"],
];
const BUILT = 2; // the nights the game can play so far; each night's quest raises it

/** Night k (0 for night 1) is open once the nights before it are won, and only if it is built. */
export const open = (k: number, won: number) => k <= won && k < BUILT;

/** The night the map chooses first: the next unwon one, or the last open one when that is not built. */
export const first = (won: number) => Math.min(won, BUILT - 1);
