// The night map's pixel art as character grids (palette in night/art.ts): a snowy signpost per night, and the padlock of a night not open yet.

const BOARD = 10; // rows of wood, the night's number on them
const POST = 10;
export const SIGN_TOP = 2; // rows above the board: its snow cap and outline

const SIGN = [
  ".ssssssssssssssssssssss.",
  "kkkkkkkkkkkkkkkkkkkkkkkk",
  ...Array.from({ length: BOARD }, (_, y) =>
    y % 4 === 1 ? "kWTTWWWWWWWWWWWWWWWWTTWk" : "kWWWWWWWWWWWWWWWWWWWWWWk",
  ),
  "kkkkkkkkkkkkkkkkkkkkkkkk",
  ...Array.from({ length: POST }, (_, y) => `..........k${y % 3 ? "tt" : "Tt"}k..........`),
  "........kssssssk........",
];

const LOCK = [
  "..kkk..",
  ".kSSSk.",
  ".kSkSk.",
  ".kSkSk.",
  "kkkkkkk",
  "kwwwwwk",
  "kwwkwwk",
  "kwwkwwk",
  "kkkkkkk",
];

export const signs = (): [string, string[]][] => [
  ["sign", SIGN],
  ["lock", LOCK],
];
