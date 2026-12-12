import type Phaser from "phaser";

// The forest's pixel art as character grids (palette in art.ts): firs, bushes, stumps and logs,
// generated so each comes in several looks. Every grid keeps a 1 px margin for its outline.
// And where the woods' and the lake's trees stand.

type Snow = { tops: number; edge: boolean };

/** Snow on the firs, with how often each look grows: every tree size comes in every look. */
const SNOW: [name: string, snow: Snow, weight: number][] = [
  ["bare", { tops: 0, edge: false }, 1],
  ["edged", { tops: 0, edge: true }, 3],
  ["dusted", { tops: 0.3, edge: false }, 3],
  ["snowy", { tops: 0.55, edge: false }, 3],
  ["covered", { tops: 0.85, edge: false }, 2],
];
const BUSHES: [name: string, snow: number][] = [
  ["bare", 0],
  ["dusted", 0.3],
  ["snowy", 0.55],
];

/** Tree texture keys, each repeated by its look's weight, so a random pick follows the weights. */
export const TREES = SNOW.flatMap(([name, , weight]) =>
  Array.from({ length: weight }, () => [`fir-${name}`, `fir-mid-${name}`, `sapling-${name}`]).flat(),
);
export const BUSH_KEYS = BUSHES.map(([name]) => `bush-${name}`);
export const PROPS = ["stump", "stump", "log", "log", "log-short", ...BUSH_KEYS];
export const SMALL = TREES.filter((key) => !/^fir-[a-z]+$/.test(key)); // lone trees: mid firs and saplings
const THICKETS = 46; // clumps of firs with open snow between them
const PER_THICKET = 7;
const SPREAD = 34; // px a thicket's trees stray from its centre
export const LONERS = 34;
export const SCATTERED = 70; // stumps, logs and bushes in the open snow

/** Clumps of firs with open snow between, lone trees, and stumps, logs and bushes, over a square `period`. */
export function grove(
  period: number,
  random: Pick<Phaser.Math.RandomDataGenerator, "between" | "normal" | "pick" | "frac">,
  plant: (x: number, y: number, key: string) => void,
) {
  for (let t = 0; t < THICKETS; t++) {
    const cx = random.between(0, period - 1);
    const cy = random.between(0, period - 1);
    for (let i = 0; i < PER_THICKET; i++) {
      const key = random.frac() < 0.2 ? random.pick(BUSH_KEYS) : random.pick(TREES);
      plant(cx + random.normal() * SPREAD, cy + random.normal() * SPREAD * 0.6, key);
    }
  }
  for (let i = 0; i < LONERS; i++) {
    plant(random.between(0, period - 1), random.between(0, period - 1), random.pick(SMALL));
  }
  for (let i = 0; i < SCATTERED; i++) {
    plant(random.between(0, period - 1), random.between(0, period - 1), random.pick(PROPS));
  }
}

const STUMP = [
  "............",
  "...kkkkkk...",
  ".kksssssskk.",
  "kssssssssssk",
  "kSssssssssSk",
  "ktSSSSSSSStk",
  "kttTttTtttTk",
  "kttTttTtttTk",
  "kTttTttTttTk",
  ".kkkkkkkkkk.",
];

/** Every forest sprite as [texture key, rows]. */
export function woods(): [string, string[]][] {
  const sprites: [string, string[]][] = [["stump", STUMP]];
  for (const [name, snow] of SNOW) {
    sprites.push([`fir-${name}`, fir(32, 44, snow)], [`fir-mid-${name}`, fir(22, 30, snow)]);
    sprites.push([`sapling-${name}`, fir(12, 14, snow)]);
  }
  for (const [name, snow] of BUSHES) sprites.push([`bush-${name}`, bush(16, 11, snow)]);
  sprites.push(["log", log(32, 11)], ["log-short", log(20, 9)]);
  sprites.push(["pillar", pillar(44)], ["pillar-short", pillar(28)]);
  return sprites;
}

/** The ice castle's pillar, `tall` px: a crowned capital, a shaft of ice lit on the left with frost glints, and a plinth. */
function pillar(tall: number) {
  const top = [
    "..k..kk..k..",
    ".kSk.kSk.kSk",
    ".kSkkwSkkwSk",
    "kkkkkkkkkkkk",
    "kwwSSSSSSllk",
    "kkkkkkkkkkkk",
  ];
  const foot = ["kkkkkkkkkkkk", "kwwSSSSSSllk", "kkkkkkkkkkkk"];
  const shaft = Array.from({ length: tall - top.length - foot.length }, (_, y) =>
    y % 7 === 3 ? ".kwSwSSSlSk." : y % 7 === 5 ? ".kwSSSwSlSk." : ".kwSSSSSlSk.",
  );
  return [...top, ...shaft, ...foot];
}

/**
 * Whether a fir pixel is snow: `tops` of each tier's upper part (0 none, 0.85 fully covered), lower
 * where the column droops, and with `edge` a band along each tier's lower edge on the sunlit side.
 */
function snowy(snow: Snow, y: number, within: number, droop: boolean, sunlit: boolean) {
  if (y === 1) return snow.tops > 0 || snow.edge;
  const top = within < snow.tops + (snow.tops > 0 && droop ? 0.2 : 0);
  return top || (snow.edge && sunlit && within > (droop ? 0.62 : 0.72));
}

/** A fir of three tiers, its snow pale blue on the shaded right side. */
function fir(width: number, height: number, snow: Snow) {
  const trunk = Math.max(2, Math.round(height / 9));
  const crown = height - trunk - 1;
  const grid = blank(width, height);
  const cx = (width - 1) / 2;
  const tier = crown / 3;
  for (let y = 1; y < crown; y++) {
    const level = Math.floor(y / tier);
    const within = (y - level * tier) / tier;
    const half = ((level + 1) / 3) * (width / 2 - 1) * (0.45 + 0.55 * within);
    for (let x = Math.ceil(cx - half); x <= Math.floor(cx + half); x++) {
      const shaded = x > cx + half * 0.35;
      const droop = (x * 7 + level * 5) % 4 === 0;
      const white = snowy(snow, y, within, droop, x < cx + half * 0.1);
      grid[y][x] = white ? (shaded ? "S" : "s") : shaded ? "F" : "f";
    }
  }
  for (let y = crown; y < height - 1; y++) {
    for (let x = Math.round(cx) - 1; x <= Math.round(cx) + 1; x++) grid[y][x] = "t";
  }
  return outline(grid);
}

/** A round bush of three overlapping clumps, snow on `snow` of each clump's top. */
function bush(width: number, height: number, snow: number) {
  const grid = blank(width, height);
  const r = (height - 2) / 2;
  const clumps = [
    [width * 0.32, height - 1 - r * 0.8, r * 0.8],
    [width * 0.52, height - 1 - r, r],
    [width * 0.72, height - 1 - r * 0.75, r * 0.75],
  ];
  for (const [cx, cy, cr] of clumps) clump(grid, cx, cy, cr, snow);
  return outline(grid);
}

function clump(grid: string[][], cx: number, cy: number, cr: number, snow: number) {
  for (let y = 1; y < grid.length - 1; y++) {
    for (let x = 1; x < grid[0].length - 1; x++) {
      if (Math.hypot(x - cx, y - cy) > cr) continue;
      const shaded = x > cx + cr * 0.3;
      const white = (y - (cy - cr)) / (2 * cr) < snow;
      grid[y][x] = white ? (shaded ? "S" : "s") : shaded ? "F" : "f";
    }
  }
}

/** A felled log lying in the snow: its cut end on the left shows the rings, snow lies along its top. */
function log(width: number, height: number) {
  const grid = blank(width, height);
  const r = (height - 3) / 2;
  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) grid[y][x] = logPixel(x, y, r, width, height);
  }
  return outline(grid);
}

function logPixel(x: number, y: number, r: number, width: number, height: number) {
  const cy = (height - 1) / 2;
  const left = 1 + r;
  const right = width - 2 - r;
  const face = Math.hypot((x - left) * 1.6, y - cy); // the cut end, an ellipse seen from the side
  if (x <= left && face > r + 0.5) return ".";
  if (x > right && Math.hypot(x - right, y - cy) > r + 0.5) return ".";
  if (x <= left + 1 && face <= r + 0.5) return face < 1.2 || face > r - 0.8 ? "T" : "W"; // heart, wood, bark
  if (y <= 2 + ((x * 5) % 3 === 0 ? 1 : 0)) return "s";
  return (x * 5 + y * 3) % 7 === 0 ? "T" : "t";
}

function blank(width: number, height: number) {
  return Array.from({ length: height }, () => Array.from({ length: width }, () => "."));
}

function outline(grid: string[][]) {
  const filled = (x: number, y: number) => ![undefined, ".", "k"].includes(grid[y]?.[x]);
  return grid.map((row, y) =>
    row
      .map((char, x) =>
        char === "." && (filled(x - 1, y) || filled(x + 1, y) || filled(x, y - 1) || filled(x, y + 1))
          ? "k"
          : char,
      )
      .join(""),
  );
}
