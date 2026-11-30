// The deliveries' pixel art as character grids (palette in art.ts): the hut, its smoke, the arrow to it
// and the HUD's house.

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
  "....krk..",
  "kkkkkrrk.",
  "krrrrrrrk",
  "kkkkkrrk.",
  "....krk..",
  "....kk...",
  "....k....",
]; // points right
const ARROW_DIAG = [
  "kk.......",
  "krk......",
  ".krk..kkk",
  "..krk.krk",
  "...krkrrk",
  "....krrrk",
  "..kkrrrrk",
  "..krrrrrk",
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

export function huts(): [string, string[]][] {
  return [
    ["hut-lit", HUT],
    ["hut", HUT.map((row) => row.replace(/y/g, "p"))],
    ["smoke", SMOKE],
    ["arrow", ARROW],
    ["arrow-diag", ARROW_DIAG],
    ["house", HOUSE],
  ];
}
