// The nights' background props as character grids (palette in art.ts); furnish.ts says where they stand.
import { HAMLET } from "./hamlet";
import { INDOORS } from "./indoors";
import { LAKESIDE } from "./lakeside";
import { PLAYROOM } from "./playroom";
import { THRONEROOM } from "./throneroom";
import { GINGER } from "./trims";
import { FOX } from "./animals";
import { drawn } from "./variants";
import { WOODLAND } from "./woodland";

const SNOWMAN = [
  "....kkkkk.....",
  "....kXXXk.....",
  "..kkkkkkkkk...",
  "....kwwwk.....",
  "...kwkwkwk....",
  "...kwwuuuk....",
  "...kwwwwSk....",
  "..kkrrrrrkk...",
  ".kwwwrrwwwSk..",
  "tkwwwwrkwwSkt.",
  ".tkwwwwwwwSt..",
  "..kwwwkwwSk...",
  ".kwwwwwwwwSk..",
  "kwwwwwwwwwSSk.",
  "kwwwwwwwwSSSk.",
  ".kwwwwwwSSSk..",
  "..kkkkkkkkk...",
];
const LAMP = [
  "..kkkkkkkkk....",
  ".kggkkkkkkkk...",
  ".kgk.....k.....",
  ".kgk.....k.....",
  ".kgk...kkkkk...",
  ".kgk..kXXXXXk..",
  ".kgk...kyyyk...",
  ".kgk...kywyk...",
  ".kgk...kywyk...",
  ".kgk...kyyyk...",
  ".kgk..kkkkkkk..",
  ".kgk.....k.....",
  ".kgk...........",
  ".kgk...........",
  ".kgk...........",
  ".kgk...........",
  ".kgk...........",
  ".kgk...........",
  ".kgk...........",
  ".kggk..........",
  "kwwwwk.........",
  "kkkkkkk........",
];
const FENCE = [
  "..kk......kk......kk......kk..",
  ".kwwk....kwwk....kwwk....kwwk.",
  ".kWWk....kWWk....kWWk....kWWk.",
  "kkWWkkkkkkWWkkkkkkWWkkkkkkWWkk",
  "kwWWwwwwwwWWwwwwwwWWwwwwwwWWwk",
  "kttttttttttttttttttttttttttttk",
  "kkWWkkkkkkWWkkkkkkWWkkkkkkWWkk",
  ".kWWk....kWWk....kWWk....kWWk.",
  "kkWWkkkkkkWWkkkkkkWWkkkkkkWWkk",
  "kttttttttttttttttttttttttttttk",
  "kkWWkkkkkkWWkkkkkkWWkkkkkkWWkk",
  ".kTTk....kTTk....kTTk....kTTk.",
  ".kkkk....kkkk....kkkk....kkkk.",
];
const WELL = [
  ".........kk.........",
  ".......kkwwkk.......",
  ".....kkwwwwwwkk.....",
  "...kkwwwwwwwwwwkk...",
  ".kkwwwwwwwwwwwSSSkk.",
  "kkkkkkkkkkkkkkkkkkkk",
  "...kWk...kk...kWk...",
  "...kWk...kk...kWk...",
  "...kWkkkkkkkkkkWk...",
  "...kWk..kttk..kWk...",
  "...kWk..kWWk..kWk...",
  "...kWk..kttk..kWk...",
  "..kkkkkkkkkkkkkkkk..",
  ".kwwwwwwwwwwwwwwSSk.",
  ".kkkkkkkkkkkkkkkkkk.",
  ".kgggkggggkgggkgGGk.",
  ".kkkkkkkkkkkkkkkkkk.",
  ".kgkggggkgggkgggGGk.",
  ".kkkkkkkkkkkkkkkkkk.",
  ".kgggkggggkgggkgGGk.",
  "..kkkkkkkkkkkkkkkk..",
];
const REEDS = [
  "...kk.....kk....",
  "..kCCk...kCCk...",
  "..kCCk.k.kCCk...",
  "..kCCkkCkkCCk.k.",
  "..kCCkkCk.kkkkCk",
  "...kk.kCk.kukkCk",
  "...ku.kCk.ku.kCk",
  "...ku..ku.ku..ku",
  "..kukk.ku.kuk.ku",
  ".kuku.kku.kuukku",
  ".k.ku.uku.ku.kku",
  "...ku..kukku..ku",
  "..wwwwwwwwwwwwww",
  ".wwwwwwwwwwwwwS.",
];
const HOLE = [
  "....wwwwwwwwww....",
  "..wwkkkkkkkkkkww..",
  ".wkkXXXXXXXXXXkkw.",
  "wkXXooooooooooXXkw",
  "wkXoooollooooooXkw",
  "wkXXooooooooooXXkw",
  ".wkkXXXXXXXXXXkkw.",
  "..wwkkkkkkkkkkww..",
  "....wwwwwwwwww....",
];
const BOAT = [
  "....................kk............",
  "...................kWtk...........",
  "..................kWtk............",
  "kkk..............kWtk..........kkk",
  "kwwkkk..........kWtk........kkkwwk",
  "krrwwwkkkkkkkkkkkkkkkkkkkkkkwwwrrk",
  ".krrrrwwwwwwwwwwwwwwwwwwwwwwrrrRk.",
  ".kWWWWWWWWWWWWWWWWWWWWWWWWWWWWttk.",
  "..krrrrrrrrrrrrrrrrrrrrrrrrrRRRk..",
  "...kWWWWWWWWWWWWWWWWWWWWWWWtttk...",
  "....kkrrrrrrrrrrrrrrrrrrrRRRkk....",
  "..wwwwkkkkkkkkkkkkkkkkkkkkkkwwww..",
  "....wwwwwwwwwwwwwwwwwwwwwwwwww....",
];
export const SPRITES: Record<string, string[]> = {
  "fox-0": FOX["fox-0"],
  "fox-1": FOX["fox-1"],
  snowman: drawn(SNOWMAN),
  "snowman-1": drawn(SNOWMAN, { r: "f" }),
  "snowman-2": drawn(SNOWMAN, { r: "l", X: "R" }),
  lamp: LAMP,
  fence: FENCE,
  well: WELL,
  gingerbread: GINGER,
  reeds: REEDS,
  hole: HOLE,
  boat: BOAT,
  "boat-1": drawn(BOAT, { r: "l", R: "p" }),
  "boat-2": drawn(BOAT, { r: "f", R: "F" }),
  ...INDOORS,
  "banner-1": drawn(INDOORS.banner, { r: "l", R: "p" }),
  "banner-2": drawn(INDOORS.banner, { r: "f", R: "F" }),
  ...WOODLAND,
  ...HAMLET,
  ...LAKESIDE,
  ...PLAYROOM,
  ...THRONEROOM,
};

/** The looks of each kind of prop: `boat`, `boat-1` and `boat-2` are three boats. */
export const kindOf = (key: string) => key.replace(/-\d$/, "");

export const scenery = () => Object.entries(SPRITES);
