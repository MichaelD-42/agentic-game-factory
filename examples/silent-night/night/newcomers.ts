// The nights' own grumps as character grids (palette in art.ts), drawn over the Humbug's body: the jumper in a hare hood,
// the charger on a sledge, the tin soldier with his popgun, and the ice guard. Each comes in every step of toughness.
import { BODY, SMILE, TOUGH, WADDLE } from "./humbugs";

type Rows = Record<number, string>;
type Sprites = [string, string[]][];

const EARS = ["..kk....kk..", ".kwwk..kwwk.", ".kwzk..kwzk.", ".kwzk..kwzk."];
const FLAT = ["............", "............", "kkkk....kkkk", "kwzwk..kwzwk"]; // laid back as it crouches and flies
const HOOD: Rows = { 0: "..kwwwwwwk..", 1: ".kwwwwwwwwk.", 2: ".kwwwwwwwwk." };
const TUCKED = [".kkk....kkk.", "............"]; // its feet drawn up in the air

const CAP: Rows = { 0: "....kkkk....", 1: "..krrrrrrk..", 2: ".kyyyyyyyyk." }; // goggles' strap under a red cap
const SLEDGE = [
  "kk..khhhhhhhhk..kk",
  "krkkkkkkkkkkkkkkrk",
  "krrrrrrrrrrrrrrrrk",
  "kkWkkkkWkkkkWkkkWk",
  "kyyyyyyyyyyyyyyyyk",
  ".kkkkkkkkkkkkkkkk.",
];

const TIN = [
  ".....kk.......",
  "....kyyk......",
  "...khhhhk.....",
  "...khyyhk.....",
  "...khhhhk.....",
  "..kkkkkkkk....",
  "...knkknk.....", // a frown
  "...knnnnk.....",
  "...knkknk.....",
  "..khhhhhhk....",
  "..khwhhwhk....",
  "..kHhhhhHk....",
  "...kwwwwk.....",
];
const POPGUN: Rows = { 10: "..khwhhkkkkkk.", 11: "..kHhhhkWWWWk." }; // at his hip
const LEVELLED: Rows = { 8: "...knkkkkkkkkk", 9: "..khhhkWWWWyyk", 10: "..khwhhkkkkkkk" }; // at his eye, the cork in it
const TIN_SMILE: Rows = { 6: "...kknnkk.....", 7: "...kznnzk.....", 8: "...knkknk....." };
const TIN_FEET = [
  ["...kwkkwk.....", "..kkk.kkk....."],
  ["....kwwk......", "....kkkk......"],
];

const CROWN: Rows = { 0: "..k..kk..k..", 1: ".kykkyykkyk.", 2: ".kyyyyyyyyk." };
const ICE_HAND: Rows = { 6: "khhhhkkkkSwk", 7: "khhhkhhhkSSk" };
const RAISED = ["........kkk.", ".......kSwwk", ".......kSSwk", "........kkk."]; // the ice held up to throw

const over = (rows: string[], ...layers: Rows[]) =>
  rows.map((row, y) => layers.find((layer) => layer[y] !== undefined)?.[y] ?? row);
const fur = (rows: string[], a: string, b: string) =>
  rows.map((row) => row.replace(/h/g, a).replace(/H/g, b));
/** The calmed face inside the outline of the body's rows. */
const smile: Rows = Object.fromEntries(
  BODY.flatMap((row, y): [number, string][] => (SMILE[y] ? [[y, row[0] + SMILE[y] + row[11]]] : [])),
);
const onSledge = (rows: string[]) => [...rows.slice(0, -1).map((row) => `...${row}...`), ...SLEDGE];

/** Each own grump's frames: `<name>-<step>-0` and `-1` as it walks, both `-calm`, and `-2` as it warns; the jumper's `-3` in
 * the air. */
export function newcomers(): Sprites {
  const sprites: Sprites = [];
  TOUGH.forEach(([a, b, scowl], step) => {
    const add = (name: string, frame: string, rows: string[], calm = false) =>
      sprites.push([`${name}-${step}-${frame}`, calm ? fur(rows, "z", "Z") : fur(rows, a, b)]);
    const tin = over(TIN, POPGUN);
    WADDLE.forEach((feet, f) => {
      add("jumper", `${f}`, [...EARS, ...over(BODY, HOOD, scowl), ...feet]);
      add("jumper", `${f}-calm`, [...EARS, ...over(BODY, HOOD, smile), ...feet], true);
      add("charger", `${f}`, onSledge(over(BODY, CAP, scowl)));
      add("charger", `${f}-calm`, onSledge(over(BODY, CAP, smile)), true);
      add("shooter", `${f}`, [...tin, ...TIN_FEET[f]]);
      add("shooter", `${f}-calm`, [...over(tin, TIN_SMILE), ...TIN_FEET[f]], true);
      add("icer", `${f}`, [...over(BODY, CROWN, ICE_HAND, scowl), ...feet]);
      add("icer", `${f}-calm`, [...over(BODY, CROWN, smile), ...feet], true);
    });
    add("jumper", "2", [...FLAT, ...over(BODY, HOOD, scowl), ...WADDLE[0]]);
    add("jumper", "3", [...FLAT, ...over(BODY, HOOD, scowl), ...TUCKED]);
    add("charger", "2", onSledge(over(BODY, CAP, scowl)));
    add("shooter", "2", [...over(TIN, LEVELLED), ...TIN_FEET[0]]);
    add("icer", "2", [...RAISED, ...over(BODY, CROWN, scowl), ...WADDLE[0]]);
  });
  sprites.push(["iceball", [".kkkkk.", "kSwwSSk", "kwwSSlk", "kwSSSlk", "kSSSllk", "kSSlllk", ".kkkkk."]]);
  sprites.push([
    "popcork",
    ["..kkkk..", ".kwwwwk.", "kwyyyywk", "kwyWWywk", "kwyWWywk", "kwyyyywk", ".kwwwwk.", "..kkkk.."],
  ]); // pale, or it is lost on the factory's planks
  sprites.push(["aim", [".kk.", "krrk", "krrk", ".kk."]]); // a dot of a charger's line
  return sprites;
}
