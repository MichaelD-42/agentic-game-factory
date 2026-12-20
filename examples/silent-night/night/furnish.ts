// Where nights 2 to 5's background props stand. None blocks anyone.
import type Phaser from "phaser";
import { onBelt } from "./belts";
import { offIce, onIce } from "./ice";
import type { Place } from "./places";
import { SPRITES } from "./scenery";

type Plant = (x: number, y: number, key: string) => void;
type Random = Pick<Phaser.Math.RandomDataGenerator, "between" | "pick">;

/** Flat on the ground: whoever walks there is drawn over it. */
export const FLAT = ["hole"];
/** Tall enough to hide a boss: these fade near him. */
export const HIGH = ["lamp", "well", "statue", "banner"];

// Each ground's props, as often as they are named, and how many of them stand in its period.
const SETS: Partial<Record<Place["ground"], { keys: string[]; count: number }>> = {
  village: { keys: ["snowman", "snowman", "lamp", "lamp", "fence", "fence", "well"], count: 260 },
  lake: { keys: ["reeds", "reeds", "reeds", "hole", "hole", "boat"], count: 700 },
  factory: { keys: ["crate", "crate", "gears", "toys", "toys"], count: 260 },
  castle: { keys: ["statue", "banner", "brazier", "brazier"], count: 260 },
};
const APART = 56; // px between two props
const NEAR_SHORE = 26; // px from the ice reeds grow at most

/** Scatters `ground`'s props over a square `period`, each only where it belongs and APART from the others. */
export function furnish(ground: Place["ground"], period: number, random: Random, plant: Plant) {
  const set = SETS[ground];
  if (!set) return;
  const at: [number, number][] = [];
  for (let i = 0; i < set.count; i++) {
    const key = random.pick(set.keys);
    const x = random.between(0, period - 1);
    const y = random.between(0, period - 1);
    if (!belongs(key, x, y) || at.some(([ax, ay]) => Math.hypot(ax - x, ay - y) < APART)) continue;
    at.push([x, y]);
    plant(x, y, key);
  }
}

/** Holes and boats lie wholly in the ice and reeds on its shore; everything else keeps off ice and belts. */
export function belongs(key: string, x: number, y: number) {
  const rows = SPRITES[key];
  const [w, h] = [rows[0].length, rows.length];
  const corners = [x - w / 2, x, x + w / 2].flatMap((cx) => [y - h, y].map((cy) => [cx, cy] as const));
  if (key === "hole" || key === "boat") return corners.every(([cx, cy]) => onIce(cx, cy));
  if (!offIce(x, y, w, h)) return false;
  if (key === "reeds") return [-NEAR_SHORE, NEAR_SHORE].some((d) => onIce(x + d, y) || onIce(x, y + d));
  return corners.every(([cx, cy]) => onBelt(cx, cy) === 0);
}
