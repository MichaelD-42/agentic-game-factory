// The deliveries' pixel art as character grids (palette in art.ts): the hut, its smoke, the arrow to it,
// the HUD's house, and the crashed sleigh with the gift he carries from it.

import { BARREL } from "./barrel";

// A snowed-in hut whose chimney the Wichtel delivers to: a candle in the window while it is lit.
const HUT = [
  ".....................kkkkk......",
  ".....................kwwwk......",
  ".....................kRmRk......",
  ".....................kmRmk......",
  "............kkkkkkkk.kRmRk......",
  "...........kwwwwwwwwkkmRmk......",
  "..........kwwwwwwwwwwkRmRk......",
  ".........kwwwwwwwwwwwkmRmk......",
  "........kwwwwwwwwwwwwwwk........",
  ".......kwwwwwwwwwwwwwwwwk.......",
  "......kwwwwwwwwwwwwwwwwwwk......",
  ".....kwwwwwwwwwwwwwwwwwSSSk.....",
  "....kwwwwwwwwwwwwwwwwwwwSSSk....",
  "...kSSSSSSSSSSSSSSSSSSSSSSSSk...",
  "..kkkkkkkkkkkkkkkkkkkkkkkkkkkk..",
  "....kttttttttttttttttttttttk....",
  "....kTTTTTTTTTTTTTTTTTTTTTTk....",
  "....kttkkkkkttttttttkkkkkttk....",
  "....kTTkyyykTkkkkkkTkyyykTTk....",
  "....kttkyyyktkTWTWktkyyykttk....",
  "....kTTkyyykTkTWTWkTkyyykTTk....",
  "....kttkkkkktkTWTWktkkkkkttk....",
  "....kTTTTTTTTkTWTWkTTTTTTTTk....",
  "....kttttttttkTWTykttttttttk....",
  "....kTTTTTTTTkTWTWkTTTTTTTTk....",
  "....kttttttttkTWTWkttttttttk....",
  "....kTTTTTTTTkTWTWkTTTTTTTTk....",
  "....kkkkkkkkkkkkkkkkkkkkkkkk....",
];
const SMOKE = [".SSS.", "SwwwS", "SwwwS", ".SSS."];
// The edge badge's head, the marker over a goal in view, and the badge's icons.
const ARROW = [
  "kk.......",
  "kyk......",
  "kyyk.....",
  "kyyyk....",
  "kyyyyk...",
  "kyyyyyk..",
  "kyyyyyyk.",
  "kyyyyyyyk",
  "kyyyyyyk.",
  "kyyyyyk..",
  "kyyyyk...",
  "kyyyk....",
  "kyyk.....",
  "kyk......",
  "kk.......",
]; // points right
const ARROW_DIAG = [
  "..........kk",
  ".........kyk",
  "........kyyk",
  ".......kyyyk",
  "......kyyyyk",
  ".....kyyyyyk",
  "....kyyyyyyk",
  "...kyyyyyyyk",
  "..kyyyyyyyyk",
  ".kyyyyyyyyyk",
  "kyyyyyyyyyyk",
  "kkkkkkkkkkkk",
]; // points down-right
const MARKER = [
  "..kkkkkkk..",
  "..kyyyyyk..",
  "..kyyyyyk..",
  "..kyyyyyk..",
  "kkkyyyyykkk",
  "kyyyyyyyyyk",
  ".kyyyyyyyk.",
  "..kyyyyyk..",
  "...kyyyk...",
  "....kyk....",
  ".....k.....",
];
const BADGE_GIFT = [
  "..kkk...kkk..",
  ".krrrk.krrrk.",
  ".krkrrkrrkrk.",
  ".kkrrrrrrrkk.",
  "kkkkkrrrkkkkk",
  "kyyyyrrryyyyk",
  "kyyyyrrryyyyk",
  "kkkkkkkkkkkkk",
  ".kyyyrrryyyk.",
  ".krrrrrrrrrk.",
  ".krrrrrrrrrk.",
  ".kyyyrrryyyk.",
  ".kyyyrrryyyk.",
  ".kkkkkkkkkkk.",
];
const BADGE_HOUSE = [
  "......k..kkk.",
  ".....kwk.krk.",
  "....kwwwkkrk.",
  "...kwwwwwkrk.",
  "..kwwwwwwwkk.",
  ".kwwwwwwwwwk.",
  "kkkkkkkkkkkkk",
  ".kttttttttTk.",
  ".ktyytkkktTk.",
  ".ktyytkrktTk.",
  ".kttttkrktTk.",
  ".kttttkrktTk.",
  ".kkkkkkkkkkk.",
];
const BADGE_BOSS = [
  "kkkkk",
  "kwwwk",
  "kwwwk",
  "kwwwk",
  "kwwwk",
  "kwwwk",
  "kkwkk",
  ".kkk.",
  "kkkkk",
  "kwwwk",
  "kwwwk",
  "kkkkk",
];
const HOUSE = [
  ".....kk.",
  "...kkkRk",
  "..kwwwkk",
  ".kwwwwwk",
  "kkkkkkkk",
  ".ktyytk.",
  ".ktyytk.",
  ".kkkkkk.",
]; // the HUD's deliveries
// A crashed sleigh tipped into a drift, its runners' curl in the air, a present spilled beside it.
const SLEIGH = [
  ".kk.....................",
  "k..k.....kkkkkk.........",
  "k...kkkkkwwwwwSk........",
  ".k..kRRkkkkkkkkk........",
  "..k.krrrRRRkkRRk........",
  "..k.krrrrrrrRRRk........",
  "..k.kkkkrrrrrrRk........",
  "..k..k.kkkkkrrRk..k...k.",
  "...kkkkk...kkkkk.krk.krk",
  ".......kkkkkk....kkrrrkk",
  "...kkkkkwwwkkkkk.kyyryyk",
  "..kwwwwwwwwwwwSk.krrrrrk",
  ".kwwwwwwwwwwSSSk.kyyryyk",
  ".kkkkkkkkkkkkkkk.kkkkkkk",
];
const GIFT = SLEIGH.slice(7).map((row) => row.slice(17)); // the sleigh's present, on his back

const BULBS = ["r", "y", "a", "z"]; // a string of lights' colours along the roof
const WREATH = [".ffff.", "ffyfff", "ff..ff", "ffffyf", ".frrf.", "..rr.."]; // on the door
const WREATH_AT = [13, 17]; // its left column and top row on HUT
const XMAS = [
  "......k......",
  ".....kyk.....",
  "....kyyyk....",
  ".....kyk.....",
  "....kfffk....",
  "...kfrfffk...",
  "...kffffFk...",
  "....kfyfk....",
  "...kffffFk...",
  "..kfzfffrfk..",
  ".kffffyfffFk.",
  "...kfffffk...",
  "..kfrffffFk..",
  ".kffffzfffyk.",
  "kfyfffffrffFk",
  "kkkkkktkkkkkk",
  ".....ktk.....",
  ".....kkk.....",
]; // a Christmas tree, beside each wall

/** A delivered house, happy again: its candles lit, a wreath on the door, lights on the roof, every other one out by turns as
 * `blink` is 0 or 1, and a Christmas tree on either side. */
function decked(blink: number) {
  const house = HUT.map((row) => row.split(""));
  for (let x = 5, bulb = 0; x < 27; x += 3, bulb++) {
    const char = bulb % 2 === blink ? BULBS[bulb % BULBS.length] : "l";
    for (const y of [12, 13]) house[y][x] = house[y][x + 1] = char;
  }
  const [left, top] = WREATH_AT;
  WREATH.forEach((row, y) =>
    row.split("").forEach((char, x) => char !== "." && (house[top + y][left + x] = char)),
  );
  const blank = ".".repeat(XMAS[0].length);
  return house.map((row, y) => {
    const tree = XMAS[y - (HUT.length - XMAS.length)] ?? blank;
    return tree + row.join("") + tree;
  });
}

export function huts(): [string, string[]][] {
  return [
    ["hut-lit", HUT],
    ["hut-decked-0", decked(0)],
    ["hut-decked-1", decked(1)],
    ["smoke", SMOKE],
    ["arrow", ARROW],
    ["arrow-diag", ARROW_DIAG],
    ["marker", MARKER],
    ["badge-gift", BADGE_GIFT],
    ["badge-house", BADGE_HOUSE],
    ["badge-boss", BADGE_BOSS],
    // a village cottage: red walls, so it never reads as a brown hut to deliver to, its windows dark
    [
      "cottage",
      HUT.map((row, y) => (y < 15 ? row : row.replace(/t/g, "r").replace(/T/g, "R").replace(/y/g, "p"))),
    ],
    ["sauna", BARREL],
    ["house", HOUSE],
    ["sleigh", SLEIGH],
    ["sleigh-empty", SLEIGH.map((row) => row.slice(0, 17) + ".......")], // the wreck once its gift is taken
    ["gift", GIFT],
  ];
}
