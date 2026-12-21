// Where the nights' background props stand. None blocks anyone.
import type Phaser from "phaser";
import { onBelt } from "./belts";
import { offIce, onIce } from "./ice";
import type { Place } from "./places";
import { SPRITES, kindOf } from "./scenery";

type Ground = Place["ground"];
type Plant = (x: number, y: number, key: string) => void;
type Random = Pick<Phaser.Math.RandomDataGenerator, "between" | "pick">;

/** Flat on the ground: whoever walks there is drawn over it. */
const FLAT = ["hole", "angel"];
/** Tall enough to hide a boss: these fade near him. */
const HIGH = "lamp well statue banner signpost feeder stall xmas-tree igloo armour throne candles".split(" ");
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
  lake: "reeds reeds reeds hole hole boat canoe igloo penguin penguin seal seal stool crystals iceblocks warning skates".split(
    " ",
  ),
  factory: "crate crate gears toys toys rocker robot train blocks paints pipes jack lever".split(" "),
  castle:
    "statue banner banner brazier brazier armour throne swan candles ruin books ice-plant chair crystals".split(
      " ",
    ),
};
export const AFLOAT = ["hole", "boat", "canoe", "seal", "stool", "skates"]; // on the ice itself
const TRIES = 900; // places tried in a period
const APART = 60; // px between two props
const AGAIN = 190; // px between two of a kind, so no view shows a row of the same
const NEAR_SHORE = 26; // px from the ice reeds grow at most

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
  for (let i = 0; i < TRIES; i++) {
    const kind = random.pick(SETS[ground]);
    const x = random.between(0, period - 1);
    const y = random.between(0, period - 1);
    const near = (a: number, b: number) => Math.min(Math.abs(a - b), period - Math.abs(a - b)); // across the seam too
    const crowded = at.some(
      ([ax, ay, other]) => Math.hypot(near(ax, x), near(ay, y)) < (other === kind ? AGAIN : APART),
    );
    if (crowded) continue;
    const key = random.pick(LOOKS[kind]);
    if (!belongs(ground, key, x, y) || !free(x, y, SPRITES[key][0].length, SPRITES[key].length)) continue;
    at.push([x, y, kind]);
    plant(x, y, key);
  }
}

const LOOKS: Record<string, string[]> = {};
for (const key of Object.keys(SPRITES)) (LOOKS[kindOf(key)] ??= []).push(key);

/** What floats or sits on the ice lies wholly on it, reeds grow on its shore, all else keeps off ice and belts. */
export function belongs(ground: Ground, key: string, x: number, y: number) {
  if (ground === "woods" || ground === "village") return true;
  const rows = SPRITES[key];
  const kind = kindOf(key);
  const [w, h] = [rows[0].length, rows.length];
  const corners = [x - w / 2, x, x + w / 2].flatMap((cx) => [y - h, y].map((cy) => [cx, cy] as const));
  if (ground === "factory") return corners.every(([cx, cy]) => onBelt(cx, cy) === 0);
  if (AFLOAT.includes(kind)) return corners.every(([cx, cy]) => onIce(cx, cy));
  if (!offIce(x, y, w, h)) return false;
  return kind !== "reeds" || [-NEAR_SHORE, NEAR_SHORE].some((d) => onIce(x + d, y) || onIce(x, y + d));
}
