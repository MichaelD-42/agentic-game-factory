import Phaser from "phaser";
import { BELTS, WIDE } from "./belts";
import { TILE } from "./ice";
import { lie, shade, stamp, tile, type Dot, type Random } from "./soil";

// The toy factory's floor, seamless: dark wooden planks with staggered joints and grain, and the conveyor belts where
// `onBelt` says, framed in steel with a roller at each end. Its treads run TREAD px apart, so TREAD tiles, each with the
// treads one px further along every belt's way, loop as the belts run.
export const TREAD = 4; // px between two treads of a belt
export const FLOORS = Array.from({ length: TREAD }, (_, f) => `factory-${f}`); // texture keys by frame, made once
const PLANK = 16; // px a plank is tall
const ROLLER = 4; // px a belt's roller is wide

export function floor(scene: Phaser.Scene) {
  const random = new Phaser.Math.RandomDataGenerator(["floor"]);
  let wood: Uint32Array | undefined; // the same planks in every frame
  for (let f = 0; f < TREAD; f++)
    wood = tile(
      scene,
      FLOORS[f],
      (dot) => {
        if (!wood) {
          planks(dot, random);
          spills(dot, random);
        }
        for (const [bx, by, length, way] of BELTS) belt(dot, bx, by, length, way * f);
      },
      wood,
    );
}

const WOOD = [
  ["#54351f", "#5a3a24"],
  ["#5a3a24", "#613f28"],
  ["#573722", "#5d3c26"],
  ["#5f3d26", "#68452c"],
];

/** Rows of planks, each a tone of its own, worn lighter where feet go, its ends staggered and nailed down, with darker grain and a
 * knot here and there. */
function planks(dot: Dot, random: Random) {
  for (let y = 0; y < TILE; y += PLANK) {
    const first = random.between(0, 63);
    for (let x = first; x < first + TILE;) {
      const left = first + TILE - x;
      const length = left < 160 ? left : random.between(64, 120); // the last one reaches round to the first
      lay(dot, random.pick(WOOD), x, y, length);
      x += length;
    }
  }
  for (let i = 0; i < 300; i++) {
    const x = random.between(0, TILE - 1);
    const y = random.between(0, TILE - 1);
    const within = y % PLANK;
    if (within < 3) continue; // not on a joint
    for (let d = random.between(4, 18); d > 0; d--) dot(x + d, y, "#4b301e");
    if (i % 12 === 0 && within < 12) stamp(dot, x, y, KNOT, "#3f2818");
  }
}

/** One plank, its joint at `left`, a nail in each corner there. */
function lay(dot: Dot, wood: string[], left: number, y: number, length: number) {
  for (let x = left; x < left + length; x++)
    for (let d = 0; d < PLANK; d++) dot(x, y + d, plank(wood, x === left, x, y + d));
  stamp(dot, left, y, NAILS, "#2c1c10");
  stamp(dot, left + length, y, ENDS, "#2c1c10");
}
const NAILS = [
  [3, 4],
  [3, 12],
];
const ENDS = [
  [-4, 4],
  [-4, 12],
];
const KNOT = [
  [0, 0],
  [1, 0],
  [2, 1],
  [-1, 1],
  [0, 2],
  [1, 2],
];

function plank(wood: string[], joint: boolean, x: number, y: number) {
  const d = y % PLANK;
  if (d === 0 || joint) return "#3f2818";
  if (d === 1) return "#7a4e34";
  if (d === PLANK - 1) return "#4b301e";
  return shade(wood, lie(x, y) * 1.3 - 0.15, x, y);
}

const PAINTS = ["#7d3a30", "#3f5f46", "#8a6a34", "#46597c"]; // dulled, so no splash reads as something to fetch
/** What the toymakers spilled: splashes of old paint, and scratches where crates were dragged. */
function spills(dot: Dot, random: Random) {
  for (let k = 0; k < 13; k++)
    splash(dot, random, random.between(0, TILE - 1), random.between(0, TILE - 1), random.between(2, 6));
  for (let k = 0; k < 18; k++) {
    const x = random.between(0, TILE - 1);
    const y = random.between(0, TILE - 1);
    const slope = (random.frac() - 0.5) * 0.8;
    for (let d = random.between(10, 34); d > 0; d--) dot(x + d, y + Math.round(d * slope), "#73502f");
  }
}

function splash(dot: Dot, random: Random, x: number, y: number, size: number) {
  const paint = random.pick(PAINTS);
  for (let dy = -size; dy <= size; dy++)
    for (let dx = -2 * size; dx <= 2 * size; dx++) {
      const r = Math.hypot(dx / 2, dy) + Math.sin(Math.atan2(dy, dx) * 5 + x);
      if (r < size - 1) dot(x + dx, y + dy, paint);
    }
  for (let drop = 0; drop < 5; drop++)
    dot(x + random.between(-3 * size, 3 * size), y + random.between(-2 * size, 2 * size), paint);
}

/** One belt: a steel frame lit on top, a dark rubber band with treads `shift` px along its way, and a roller at each end. */
function belt(dot: Dot, bx: number, by: number, length: number, shift: number) {
  for (let u = 0; u < length; u++)
    for (let v = 0; v < WIDE; v++) {
      const edge = v === 0 || v === WIDE - 1 || u === 0 || u === length - 1;
      dot(bx + u, by + v, edge ? "#10141c" : band(u, v, length, shift));
    }
}

/** A belt's colour inside its outline at u along it and v across: the frame's lit top and shaded foot, a roller, or the band. */
function band(u: number, v: number, length: number, shift: number) {
  if (v === 1) return "#6d84a8";
  if (v === WIDE - 2) return "#383c43";
  if (u < ROLLER || u >= length - ROLLER) return v % 3 === 0 ? "#383c43" : "#6d84a8"; // a ribbed steel roller
  return (((u - shift) % TREAD) + TREAD) % TREAD === 0 ? "#4a4f57" : "#232f45"; // a tread, or the rubber between
}
