// The night map's pixel art as character grids (palette in night/art.ts): a snowy signpost per night, the padlock of a night not open yet, the Frost snowflake and its star.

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

// The Frost toggle under a sign: a six-armed snowflake, bright when on, dull when off.
const SNOWFLAKE = [
  "......k......",
  "...k.kwk.k...",
  "..kwkkwkkwk..",
  "...kwkwkwk...",
  ".k..kwwwk..k.",
  "kwkkkwSwkkkwk",
  "kwwwwSSSwwwwk",
  "kwkkkwSwkkkwk",
  ".k..kwwwk..k.",
  "...kwkwkwk...",
  "..kwkkwkkwk..",
  "...k.kwk.k...",
  "......k......",
];
const FROST_STAR = ["..k..", ".kSk.", "kSwSk", ".kSk.", "..k.."]; // a night won on Frost: the gold star's shape in ice

export const signs = (): [string, string[]][] => [
  ["sign", SIGN],
  ["lock", LOCK],
  ["snowflake", SNOWFLAKE],
  ["snowflake-off", SNOWFLAKE.map((row) => row.replace(/S/g, "p").replace(/w/g, "l"))],
  ["frost-star", FROST_STAR],
];
