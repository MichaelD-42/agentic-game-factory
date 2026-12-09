// The deliveries' pixel art as character grids (palette in art.ts): the hut, its smoke, the arrow to it,
// the HUD's house, and the crashed sleigh with the gift he carries from it.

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
const ARROW = [
  "....k....",
  "....kk...",
  "....kyk..",
  "kkkkkyyk.",
  "kyyyyyyyk",
  "kkkkkyyk.",
  "....kyk..",
  "....kk...",
  "....k....",
]; // points right
const ARROW_DIAG = [
  "kk.......",
  "kyk......",
  ".kyk..kkk",
  "..kyk.kyk",
  "...kykyyk",
  "....kyyyk",
  "..kkyyyyk",
  "..kyyyyyk",
  "..kkkkkkk",
]; // points down-right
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

export function huts(): [string, string[]][] {
  return [
    ["hut-lit", HUT],
    ["hut", HUT.map((row) => row.replace(/y/g, "p"))],
    ["smoke", SMOKE],
    ["arrow", ARROW],
    ["arrow-diag", ARROW_DIAG],
    // a village cottage: red walls, so it never reads as a brown hut to deliver to, its windows dark
    [
      "cottage",
      HUT.map((row, y) => (y < 15 ? row : row.replace(/t/g, "r").replace(/T/g, "R").replace(/y/g, "p"))),
    ],
    ["house", HOUSE],
    ["sleigh", SLEIGH],
    ["sleigh-empty", SLEIGH.map((row) => row.slice(0, 17) + ".......")], // the wreck once its gift is taken
    ["gift", GIFT],
  ];
}
