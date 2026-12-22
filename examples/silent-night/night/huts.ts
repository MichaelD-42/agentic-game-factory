// The deliveries' pixel art as character grids (palette in art.ts): the hut, its smoke, the arrow to it,
// and the HUD's house.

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

export function huts(): [string, string[]][] {
  return [
    ["smoke", SMOKE],
    ["arrow", ARROW],
    ["arrow-diag", ARROW_DIAG],
    ["marker", MARKER],
    ["badge-gift", BADGE_GIFT],
    ["badge-house", BADGE_HOUSE],
    ["badge-boss", BADGE_BOSS],
    ["house", HOUSE],
  ];
}
