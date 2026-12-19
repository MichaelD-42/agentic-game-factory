// The Workshop's code sprites: the hut's unlock icons, the level-up cards' and what the gifts leave in the snow;
// and the Banish's icon.

// A red glass bauble with a gold cap, dropped behind the Wichtel; also its card.
const BAUBLE = ["...k...", "..kyk..", ".kkkkk.", "krwrrrk", "kwrrrrk", "krrrrRk", ".kRRRk.", "..kkk.."];
// The Christmas star over his head, whose beam sweeps round him; also its card. "star" is the dizzy General's.
const XMAS_STAR = [
  "....k....",
  "...kyk...",
  "kkkyyykkk",
  "kyywyyyyk",
  ".kyyyyyk.",
  "..kyyyk..",
  ".kyykyyk.",
  ".kyk.kyk.",
  ".kk...kk.",
];
// The warm scarf, red and white, its fringe gold.
const SCARF = [
  "kkkkkkkkk",
  "krwrwrwrk",
  "kkkkkkwrk",
  ".....krwk",
  ".....kwrk",
  ".....krwk",
  ".....kwrk",
  ".....kkkk",
  ".....kyky",
];
// The lantern: a candle in a wooden frame.
const LANTERN = [
  "..kkk..",
  "..k.k..",
  ".kkkkk.",
  "kTyyyTk",
  "kTywyTk",
  "kTyyyTk",
  "kTyyyTk",
  ".kkkkk.",
  "..kkk..",
];
// The lucky sock, a clover on its foot.
const SOCK = [
  ".kkkkk..",
  ".kwwwk..",
  ".kwwwk..",
  ".krrrk..",
  ".krfrk..",
  ".krrrk..",
  ".krrrkk.",
  "krrrrrrk",
  "kwrrrrwk",
  ".kkkkkk.",
];
// A reindeer galloping right, red-nosed, antlers of cut wood; two frames of legs, stretched and tucked.
const REINDEER = [
  "............k.k...",
  "...........kWkWk..",
  "...........kWWWk..",
  "............kqqqk.",
  "............kqkqqk",
  "............kqqqqr",
  ".kk........kqqqkk.",
  "kwkkkkkkkkkqqqk...",
  "kqqqqqqqqqqqqk....",
  ".kqqqqqqqqqqqk....",
  ".kQwwwwwwwwQk.....",
  ".kQkkkkkkkkQk.....",
];
const STRETCHED = ["kQk.......kQk.....", "kk.........kk....."];
const TUCKED = ["..kQk...kQk.......", "..kk.....kk......."];
const BANISH = [
  "kkkkkkk",
  "kwwwwwk",
  "krwwwrk",
  "kwrwrwk",
  "kwwrwwk",
  "kwrwrwk",
  "krwwwrk",
  "kwwwwwk",
  "kkkkkkk",
]; // a card crossed out
const BEAM = [".yy.", "ywwy", "ywwy", ".yy."]; // one glow of the star's beam: light, so no outline

export function trinkets(): [string, string[]][] {
  return [
    ["bauble", BAUBLE],
    ["xmas-star", XMAS_STAR],
    ["scarf", SCARF],
    ["lantern", LANTERN],
    ["sock", SOCK],
    ["reindeer", [...REINDEER, ...STRETCHED]],
    ["reindeer-1", [...REINDEER, ...TUCKED]],
    ["beam", BEAM],
    ["banish", BANISH],
  ];
}
