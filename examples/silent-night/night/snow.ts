import Phaser from "phaser";
import { TILE, onIce } from "./ice";
import { crack, fold, grass, lie, shade, tile, tracks, type Dot, WRAP, type Random } from "./soil";

// Moonlit snow, seamless: soft drifts, lit on top and shaded below, animal tracks, frozen grass and sparkles, from a seeded
// generator so every load looks the same. The woods have a trodden path through it; the village two lanes, packed flat, with sled ruts;
// the lake its ice; the castle is a floor of frosted flagstones with the lake's ice on it.
const SNOW = ["#3c5382", "#466093", "#5270a6", "#6486bb"]; // a hollow to a drift's lit side
const PACKED = ["#4d699c", "#5876aa", "#6585b9"]; // trodden flat

export function snow(
  scene: Phaser.Scene,
  key = "snow",
  ground: "woods" | "village" | "lake" | "castle" = "woods",
) {
  const random = new Phaser.Math.RandomDataGenerator(["snow"]);
  const icy = ground === "lake" || ground === "castle";
  const bare = (x: number, y: number) =>
    icy ? onIce(x, y) : ground === "village" ? inLane(fold(x), fold(y)) : offPath(x, y) < TRODDEN;
  tile(scene, key, (dot) => {
    if (ground === "castle") flags(dot, random);
    else {
      for (let y = 0; y < TILE; y++) for (let x = 0; x < TILE; x++) dot(x, y, shade(SNOW, lie(x, y), x, y));
      drifts(dot, random);
      if (ground === "woods") path(dot, random);
      if (ground === "village") lanes(dot, random);
      tracks(dot, random, bare);
      grass(dot, random, bare);
    }
    if (icy) frozen(dot, random);
    for (let i = 0; i < 700; i++)
      dot(random.between(0, TILE - 1), random.between(0, TILE - 1), i % 3 ? "#a9c2ea" : "#eef4f8");
  });
}

/** Wind-blown crests, each lit along its top, its shade fading out below it. */
export function drifts(dot: Dot, random: Random, bare: (x: number, y: number) => boolean = () => false) {
  for (let i = 0; i < 110; i++) {
    const x = random.between(0, TILE - 1);
    const y = random.between(0, TILE - 1);
    const length = random.between(14, 44);
    const height = random.between(2, 5);
    if (bare(x, y) || bare(x + length, y) || bare(x + length / 2, y)) continue;
    for (let d = 0; d < length; d++) {
      const swell = Math.sin((Math.PI * d) / length);
      const top = y - Math.round(swell * height);
      dot(x + d, top, "#a3bfe6");
      dot(x + d, top + 1, "#364a7c");
      for (let h = 2 + ((x + d + top) % 2); h < 2 + swell * 4; h += 2) dot(x + d, top + h, "#3f568a");
    }
  }
}

const TRODDEN = 8; // px from the path's middle to its edge
/** How far (x, y) is from the middle of the woods' path, which winds across the tile and meets itself at its seam. */
function offPath(x: number, y: number) {
  const a = (2 * Math.PI * x) / TILE;
  const middle = 250 + 46 * Math.sin(a) + 16 * Math.sin(3 * a + 1);
  return Math.abs(fold(y - middle + TILE / 2) - TILE / 2);
}

/** The path, packed flat between two low banks, with the boot prints of who went before him. */
function path(dot: Dot, random: Random) {
  for (let y = 0; y < TILE; y++)
    for (let x = 0; x < TILE; x++) {
      const off = offPath(x, y) + Math.sin(x * 0.7) * 0.8;
      if (off < TRODDEN) dot(x, y, shade(PACKED, lie(y, x), x, y));
      else if (off < TRODDEN + 1.5) dot(x, y, "#364a7c");
    }
  for (let x = 0; x < TILE; x += 9) {
    let y = 0;
    while (offPath(x, y) > 1) y++;
    print(dot, x, y + (x % 2 ? 4 : -2) + random.between(-1, 1));
  }
}

/** A boot's print, pressed into the snow. */
function print(dot: Dot, x: number, y: number) {
  for (const dx of [0, 1, 3]) dot(x + dx, y, "#364a7c");
  for (const dx of [0, 1, 2, 3]) dot(x + dx, y + 1, "#435b8e");
}

export const LANE = 24; // px across a village lane
export const LANES = [200, 320]; // px into the tile where the lane across and the lane down run
const RUTS = [8, 15]; // px into a lane a sled's runners went
const inLane = (x: number, y: number) =>
  (y >= LANES[0] && y < LANES[0] + LANE) || (x >= LANES[1] && x < LANES[1] + LANE);

/** A lane across the tile and one down it, the bank lit on one side and shaded on the other, with two sled ruts and boot prints. */
function lanes(dot: Dot, random: Random) {
  const [across, down] = LANES;
  for (let along = 0; along < TILE; along++)
    for (let d = 0; d < LANE; d++)
      for (const [x, y] of [
        [along, across + d],
        [down + d, along],
      ])
        dot(x, y, laneTone(d, x, y));
  for (let k = 0; k < 60; k++) {
    const [along, d] = [random.between(0, TILE - 1), random.between(2, LANE - 5)];
    if (k % 2) print(dot, along, across + d);
    else print(dot, down + d, along);
  }
}

function laneTone(d: number, x: number, y: number) {
  if (d === 0) return "#a3bfe6";
  if (d === LANE - 1) return "#364a7c";
  return RUTS.includes(d) ? "#435b8e" : shade(PACKED, lie(y, x), x, y);
}

const FLAG = 64; // px: a flagstone's width; the tile holds a whole number of them, so its repeat shows no seam
const ROW = 32; // px: a row of them
const STONES = [
  ["#43577a", "#4a5f80"],
  ["#4a5f80", "#516788"],
  ["#475b7a", "#4e6384"],
  ["#506585", "#586e90"],
];
/** The castle's floor: rows of flagstones, each a tone of its own and worn lighter in its middle, half a stone along from the row
 * before, a lit edge below each joint; some cracked or chipped, snow blown into the corners. */
function flags(dot: Dot, random: Random) {
  const wear = Array.from({ length: (TILE / FLAG) * (TILE / ROW) }, () =>
    random.between(0, STONES.length - 1),
  );
  for (let y = 0; y < TILE; y++)
    for (let x = 0; x < TILE; x++) {
      const row = Math.floor(y / ROW);
      const shifted = fold(x + (row % 2) * (FLAG / 2));
      const [along, down] = [shifted % FLAG, y % ROW];
      const stone = STONES[wear[row * (TILE / FLAG) + Math.floor(shifted / FLAG)]];
      const middle = 1 - Math.hypot((along - FLAG / 2) / FLAG, (down - ROW / 2) / ROW) * 1.6;
      if (down === 0 || along === 0) dot(x, y, "#26324a");
      else if (down === 1 || along === 1) dot(x, y, "#6d84a8");
      else if (down === ROW - 1 || along === FLAG - 1) dot(x, y, "#394b69");
      else dot(x, y, shade(stone, middle, x, y));
    }
  for (let k = 0; k < 16; k++)
    crack(
      dot,
      random,
      [random.between(0, TILE - 1), random.between(0, TILE - 1), random.frac() * 6.3, 26],
      ["#2c3a55", "#6d84a8"],
      (_, y) => fold(y) % ROW > 2,
    );
  for (let k = 0; k < 44; k++)
    corner(dot, random.between(0, 7) * FLAG, random.between(0, 15), random.between(4, 11));
}

/** Snow blown into the corner where three flagstones meet. */
function corner(dot: Dot, x: number, row: number, size: number) {
  const left = x + (row % 2) * (FLAG / 2);
  for (let dx = 0; dx < 2 * size; dx++) {
    const tall = size * (1 - Math.sqrt(dx / (2 * size))) ** 1.2; // it thins out along both walls
    for (let dy = 0; dy < tall; dy++)
      dot(left + 1 + dx, row * ROW + ROW - 1 - dy, dy > tall - 2 ? "#a3bfe6" : "#a9bcd6");
  }
}

const DEEP = 26; // px from the shore the ice is at its deepest
const ICE = ["#7c92b7", "#869bbe", "#a9c2ea", "#9db1ce"]; // deep to shallow: all pale, so a shadow reads on it

/** The ice where `onIce` says: darker the further from the shore, streaked, cracked, with blown snow on it, inside a snowy bank. */
function frozen(dot: Dot, random: Random) {
  const shore = shores();
  const at = (x: number, y: number) => shore[(y & WRAP) * TILE + (x & WRAP)];
  for (let y = 0; y < TILE; y++)
    for (let x = 0; x < TILE; x++) {
      const color = at(x, y) > 0 ? sheen(x, y, at(x, y)) : bank(at, x, y);
      if (color) dot(x, y, color);
    }
  for (let k = 0; k < 22; k++)
    crack(
      dot,
      random,
      [random.between(0, TILE - 1), random.between(0, TILE - 1), random.frac() * 6.3, random.between(24, 64)],
      ["#647aa1", "#c3d2e6"],
      (x, y) => at(x, y) > 3,
    );
}

/** The snowy bank's colour at (x, y) off the ice: bright above it, shaded below, none further off. */
function bank(at: (x: number, y: number) => number, x: number, y: number) {
  if (at(x, y + 1) || at(x, y + 2) || at(x, y + 3)) return "#eef4f8";
  if (at(x, y + 4) || at(x - 2, y) || at(x + 2, y)) return "#c3d2e6";
  return at(x, y - 1) || at(x, y - 2) ? "#364a7c" : undefined;
}

/** Each pixel's distance from the shore, 0 off the ice, DEEP at most: two sweeps each way, round the tile's seams. */
function shores() {
  const far = new Uint8Array(TILE * TILE);
  for (let i = 0; i < far.length; i++) far[i] = onIce(i % TILE, Math.floor(i / TILE)) ? DEEP : 0;
  for (let sweep = 0; sweep < 4; sweep++) {
    const back = sweep % 2 ? -1 : 1;
    for (let k = 0; k < far.length; k++) {
      const i = back > 0 ? k : far.length - 1 - k;
      const [x, y] = [i % TILE, Math.floor(i / TILE)];
      const near = Math.min(far[y * TILE + ((x - back) & WRAP)], far[((y - back) & WRAP) * TILE + x]);
      far[i] = Math.min(far[i], near + 1);
    }
  }
  return far;
}

/** The ice's colour at (x, y), `d` px from the shore: a shaded edge under the bank, lighter diagonal streaks, snow blown over it. */
function sheen(x: number, y: number, d: number) {
  if (d < 3) return "#6d84a8";
  if ((x + 2 * y) % 31 < 2 && lie(y, x) > 0.45) return "#a9bcd6";
  const blown = lie(x + 90, y * 2) - 0.8;
  if (blown > 0 && shade(["", "x"], blown * 5, x, y)) return "#b9c9df";
  return shade(ICE, 1 - d / DEEP, x, y);
}

// The warm light a lit hut throws on the snow: two flat ellipses with dithered rims, as the art has no soft gradients.
export function glow(scene: Phaser.Scene) {
  const texture = scene.textures.createCanvas("glow", 96, 48)!;
  const ctx = texture.getContext();
  ctx.fillStyle = "rgba(255, 130, 0, 0.3)";
  const rims = [47, 41, 30, 24]; // px: each ellipse's dithered rim, then its solid middle
  for (let i = 0; i < 96 * 48; i++) {
    const x = i % 96;
    const y = Math.floor(i / 96);
    const r = Math.hypot(x - 47.5, (y - 23.5) * 2);
    const solid = rims.filter((rim, k) => r < rim && (k % 2 === 1 || (x + y) % 2 === 0)).length;
    for (let k = 0; k < Math.ceil(solid / 2); k++) ctx.fillRect(x, y, 1, 1);
  }
  texture.refresh();
}

// Falling snow, seamless: mostly single pixels, a few of two, so near flakes read as nearer.
export function flakes(scene: Phaser.Scene) {
  const size = 256;
  const texture = scene.textures.createCanvas("flakes", size, size)!;
  const ctx = texture.getContext();
  const random = new Phaser.Math.RandomDataGenerator(["flakes"]);
  ctx.fillStyle = "#eef4f8";
  for (let i = 0; i < 60; i++) {
    const flake = i % 4 === 0 ? 2 : 1;
    ctx.fillRect(random.between(0, size - 2), random.between(0, size - 2), flake, flake);
  }
  texture.refresh();
}
