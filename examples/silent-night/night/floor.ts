import Phaser from "phaser";
import { BELTS, WIDE } from "./belts";
import { TILE } from "./ice";

// The toy factory's floor, seamless: dark wooden planks with staggered joints and grain, and the conveyor belts where
// `onBelt` says, framed in steel with a roller at each end. Its treads run TREAD px apart, so TREAD tiles, each with the
// treads one px further along every belt's way, loop as the belts run.
export const TREAD = 4; // px between two treads of a belt
export const FLOORS = Array.from({ length: TREAD }, (_, f) => `factory-${f}`); // texture keys by frame, made once
const PLANK = 16; // px a plank is tall
const ROLLER = 4; // px a belt's roller is wide

export function floor(scene: Phaser.Scene) {
  for (let f = 0; f < TREAD; f++) {
    const texture = scene.textures.createCanvas(FLOORS[f], TILE, TILE)!;
    const ctx = texture.getContext();
    const random = new Phaser.Math.RandomDataGenerator(["floor"]); // the same planks in every frame
    const dot = (x: number, y: number, color: string) => {
      ctx.fillStyle = color;
      ctx.fillRect(((x % TILE) + TILE) % TILE, ((y % TILE) + TILE) % TILE, 1, 1);
    };
    planks(ctx, dot, random);
    for (const [bx, by, length, way] of BELTS) belt(dot, bx, by, length, way * f);
    texture.refresh();
  }
}

/** Rows of planks, each joint lit along its top, ends staggered, and a few darker grain streaks. */
function planks(
  ctx: CanvasRenderingContext2D,
  dot: (x: number, y: number, color: string) => void,
  random: Phaser.Math.RandomDataGenerator,
) {
  ctx.fillStyle = "#5a3a24";
  ctx.fillRect(0, 0, TILE, TILE);
  for (let y = 0; y < TILE; y += PLANK) {
    for (let x = 0; x < TILE; x++) {
      dot(x, y, "#3f2818");
      dot(x, y + 1, "#7a4e34");
    }
    for (let x = random.between(0, 63); x < TILE; x += random.between(64, 160))
      for (let d = 0; d < PLANK; d++) dot(x, y + d, "#3f2818");
  }
  for (let i = 0; i < 260; i++) {
    const x = random.between(0, TILE - 1);
    const y = random.between(0, TILE - 1);
    if (y % PLANK < 3) continue; // not on a joint
    for (let d = random.between(4, 14); d > 0; d--) dot(x + d, y, "#4b301e");
  }
}

/** One belt: a steel frame lit on top, a dark rubber band with treads `shift` px along its way, and a roller at each end. */
function belt(
  dot: (x: number, y: number, color: string) => void,
  bx: number,
  by: number,
  length: number,
  shift: number,
) {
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
