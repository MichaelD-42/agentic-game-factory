// Where the nights' background props stand. None blocks anyone.
import type Phaser from "phaser";
import { onBelt } from "./belts";
import { offIce, onIce } from "./ice";
import type { Place } from "./places";
import { kindOf, looksOf, sizeOf } from "./scenery";

type Ground = Place["ground"];
type Plant = (x: number, y: number, key: string) => void;
type Random = Pick<Phaser.Math.RandomDataGenerator, "between" | "pick">;

/** Flat on the ground: whoever walks there is drawn over it. */
const FLAT = ["hole", "angel", "fairyring"];
/** Tall enough to hide a boss: these fade near him. */
const HIGH =
  "lamp well statue banner signpost feeder stall xmas-tree igloo fishtent fishrack oven shelf startree heartsign armour throne candles treehouse branch wishwell runestone booth ferris pyramid treesale bulbpole chalet crag icefall lift".split(
    " ",
  );
export const flat = (key: string) => FLAT.includes(kindOf(key));
export const high = (key: string) => HIGH.includes(kindOf(key));

// Each ground's kinds of props, the ones named twice twice as often.
export const SETS: Record<Ground, string[]> = {
  woods: "fox signpost sled woodpile feeder angel hare hare owl toadstools toadstools campfire snowman".split(
    " ",
  ),
  village:
    "snowman snowchild lamp lamp fence fence well gingerbread stall stall xmas-tree bench mailbox cart snowfort barrels".split(
      " ",
    ),
  forest:
    "treehouse treehouse treehouse glowcaps glowcaps glowcaps fairyring roots roots branch branch candlestump fern fern fern wishwell hollow runestone picnic owl hare".split(
      " ",
    ),
  lake: "reeds reeds reeds hole angler angler fishtent fishrack catch boat canoe igloo penguin penguin seal seal stool crystals iceblocks warning skates".split(
    " ",
  ),
  market:
    "booth booth ferris pyramid pyramid roaster treesale bulbpole bulbpole bulbpole barreltable barreltable sheep organ xmas-tree snowman bench".split(
      " ",
    ),
  bakery:
    "oven table flour tray cake shelf startree startree canes canes trolley heartsign advent yulelog cookietrain gingerbread xmas-tree".split(
      " ",
    ),
  mountain:
    "chalet chalet crag crag crag crag icefall cairn lift lift gate gate skirack marmot marmot ibex rescuer spyglass signpost snowman hare".split(
      " ",
    ),
  factory: "crate crate gears toys toys rocker robot train blocks paints pipes jack lever".split(" "),
  castle:
    "statue banner banner brazier brazier armour throne swan candles ruin books ice-plant chair crystals".split(
      " ",
    ),
};
export const AFLOAT = ["hole", "boat", "canoe", "seal", "stool", "skates", "angler", "fishtent", "catch"]; // on the ice itself
const TRIES = 900; // places tried in a period
const FIRST = 300; // and for the first of each kind, so a big one that seldom fits stands somewhere
const APART = 84; // px between two props
const AGAIN = 190; // px between two of a kind, so no view shows a row of the same
const NEAR_SHORE = 34; // px from the ice reeds grow at most

/** Scatters `ground`'s props over a square `period`, each only where it belongs and `free` says nothing else stands,
 * APART from the others, its look drawn by lot. */
export function furnish(
  ground: Ground,
  period: number,
  random: Random,
  plant: Plant,
  free: (x: number, y: number, width: number, height: number) => boolean = () => true,
) {
  const at: [number, number, string][] = [];
  const put = (kind: string) => {
    const x = random.between(0, period - 1);
    const y = random.between(0, period - 1);
    const near = (a: number, b: number) => Math.min(Math.abs(a - b), period - Math.abs(a - b)); // across the seam too
    const crowded = at.some(
      ([ax, ay, other]) => Math.hypot(near(ax, x), near(ay, y)) < (other === kind ? AGAIN : APART),
    );
    if (crowded) return false;
    const key = random.pick(LOOKS[kind]);
    const [w, h] = sizeOf(key);
    if (!belongs(ground, key, x, y) || !free(x, y, w, h)) return false;
    at.push([x, y, kind]);
    plant(x, y, key);
    return true;
  };
  for (const kind of new Set(SETS[ground])) for (let i = 0; i < FIRST && !put(kind); i++);
  for (let i = 0; i < TRIES; i++) put(random.pick(SETS[ground]));
}

const LOOKS = Object.fromEntries(
  Object.values(SETS)
    .flat()
    .map((kind) => [kind, looksOf(kind)]),
);

/** What floats or sits on the ice lies wholly on it, reeds grow on its shore, all else keeps off ice and belts. */
export function belongs(ground: Ground, key: string, x: number, y: number) {
  if (ground !== "lake" && ground !== "factory" && ground !== "castle") return true;
  const kind = kindOf(key);
  const [w, h] = sizeOf(key);
  const corners = [x - w / 2, x, x + w / 2].flatMap((cx) => [y - h, y].map((cy) => [cx, cy] as const));
  if (ground === "factory") return corners.every(([cx, cy]) => onBelt(cx, cy) === 0);
  if (AFLOAT.includes(kind)) return corners.every(([cx, cy]) => onIce(cx, cy));
  if (!offIce(x, y, w, h)) return false;
  return kind !== "reeds" || [-NEAR_SHORE, NEAR_SHORE].some((d) => onIce(x + d, y) || onIce(x, y + d));
}
