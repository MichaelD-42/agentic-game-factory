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
// The reindeer's card: red-nosed, antlers of cut wood.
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
  "kQk.......kQk.....",
  "kk.........kk.....",
];
// The one that gallops, a head taller than a grump and as wide as the path it clears, in a red harness; two frames of legs.
const GALLOPER = [
  ".................k.k..k.k.",
  "................kWkWkkWkWk",
  "................kWWWkkWWWk",
  ".................kWWkkWWk.",
  "..................kWkWk...",
  "................kkkqqqkk..",
  "...............kQkqqqqqqk.",
  "................kkqqkqqqqk",
  ".................kqqqqqqrr",
  "..kk.............kqqqqqkrr",
  ".kwwk...........kqqqqkkk..",
  ".kwqkkkkkkkkkkkkrrrrrk....",
  "kqqqqqqqqqqqqqqqqrWrqk....",
  "kqqqqqqqqqqqqqqqqqrqqk....",
  ".kqqqqqqqqqqqqqqqqqqk.....",
  ".kQqqqqqqqqqqqqqqqqQk.....",
  ".kQQwwwwwwwwwwwwwQQk......",
  ".kQQkwwwwwwwwwwkkQQk......",
  ".kQQkkkkkkkkkkk.kQQk......",
];
const STRETCHED = ["kQQk............kkQQk.....", "kQk...............kQQk....", "kkk................kkk...."];
const TUCKED = ["..kQQk.........kQQk.......", "...kQQk.......kQQk........", "....kkk.......kkk........."];
const CANE = [
  "..kkkk..",
  ".krwwrk.",
  "krkkkkwk",
  "kwk..krk",
  "kkk..kwk",
  ".....krk",
  ".....kwk",
  ".....krk",
  ".....kwk",
  ".....kkk",
]; // a candy cane, red and white
const MITTEN = [
  ".kkkk...",
  "krrrrk..",
  "krrrrkkk",
  "krrrrkrk",
  "krrrrrrk",
  "kRRRRRk.",
  "kwwwwwk.",
  ".kkkkk..",
]; // the quick-hands card: his red mitten
const BOOT = ["..kkkk..", "..kbbk..", "..kbbk..", "..kbbk..", "..kbbkk.", ".kbbbbbk", "kbbbbbbk", ".kkkkkk."]; // the hut's quick boots: his felt boot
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

// One strip of the Northern lights' curtain, fading up from its bright hem: light, so no outline.
const CURTAIN = [".a.", ".a.", "...", ".a.", "aa.", ".aa", "aaa", "aaa", "awa", "awa", ".w."];

export function trinkets(): [string, string[]][] {
  return [
    ["bauble", BAUBLE],
    ["bauble-green", BAUBLE.map((row) => row.replace(/r/g, "f").replace(/R/g, "F"))], // the Bauble garland's others
    ["bauble-ice", BAUBLE.map((row) => row.replace(/r/g, "S").replace(/R/g, "l"))],
    ["cane", CANE],
    ["mitten", MITTEN],
    ["boot", BOOT],
    ["xmas-star", XMAS_STAR],
    ["scarf", SCARF],
    ["lantern", LANTERN],
    ["sock", SOCK],
    ["reindeer", REINDEER],
    ["galloper", [...GALLOPER, ...STRETCHED]],
    ["galloper-1", [...GALLOPER, ...TUCKED]],
    ["beam", BEAM],
    ["curtain", CURTAIN],
    ["curtain-pink", CURTAIN.map((row) => row.replace(/a/g, "z"))],
    ["banish", BANISH],
  ];
}
