// The nutcracker's pixel art as character grids (palette in art.ts): an original wooden toy soldier seen from the
// front, with a tall black hat, a square wooden jaw, a red coat and white trousers.

const GRUMPY = [
  "...kkkk...",
  "..kXXXXk..",
  "..kXyyXk..",
  "..kXXXXk..",
  ".kkkkkkkk.",
  ".kkknnkkk.", // heavy brows
  ".knknnknk.",
  ".knnnnnnk.",
  ".kWWWWWWk.",
  ".kWkkkkWk.", // a clenched jaw
  ".kWWWWWWk.",
  "krrryyrrrk",
  "krRrrrrRrk",
  ".krrrrrrk.",
];
/** A calmed nutcracker's face: brows gone, eyes shut, pink cheeks, the jaw turned up in a smile. */
const CALM: Record<number, string> = {
  5: ".knnnnnnk.",
  6: ".kkknnkkk.",
  7: ".kznnnnzk.",
  8: ".kWkWWkWk.",
  9: ".kWWkkWWk.",
};
const MARCHING = [
  [".kwwkkwwk.", ".kkk..kkk."],
  ["..kwkkwk..", "..kk..kk.."],
];

/** A soldier's marching frames, grumpy and calmed, as [texture key, rows]: `<key>-<frame>` and `<key>-<frame>-calm`. */
function soldier(
  key: string,
  body: string[],
  face: Record<number, string>,
  legs: string[][],
  colours = (rows: string[]) => rows,
): [string, string[]][] {
  // Hat and coat both turn pink, so a calmed soldier reads at 16 px, not only by its face; `colours` repaints only the grumpy one.
  const calm = body.map((row, y) => face[y] ?? row.replace(/r/g, "z").replace(/[RX]/g, "Z"));
  return legs.flatMap((feet, frame): [string, string[]][] => [
    [`${key}-${frame}`, [...colours(body), ...feet]],
    [`${key}-${frame}-calm`, [...calm, ...feet]],
  ]);
}

// The same soldier from the side, facing right: marching sideways he strides instead of sliding.
const SIDE = [
  "...kkkk...",
  "..kXXXXk..",
  "..kXXXyk..",
  "..kXXXXk..",
  ".kkkkkkkk.",
  "..knnkkkk.", // a heavy brow
  "..knnnkwk.",
  "..knnnnnNk",
  "..kWWWWWk.",
  "..kWWkkkk.", // a clenched jaw
  "..kWWWWWk.",
  "..krrrrrk.",
  "..krRRryk.",
  "..krRrrrk.",
];
const SIDE_CALM: Record<number, string> = {
  5: "..knnnnnk.",
  6: "..knnkkkk.",
  7: "..knnznnNk",
  9: "..kWkWWkk.",
  10: "..kWWkkWk.",
};
const STRIDING = [
  ["..kwwkwwk.", ".kkk..kkk."],
  ["...kwwk...", "...kkkk..."],
];

// The factory's wind-up soldiers carry a gold key in their backs: its bow seen flat, and edge-on as it turns.
const KEY = {
  flat: ["kkk.", "kyk.", "kyyy", "kyk.", "kkk."],
  edge: [".k..", ".y..", ".yyy", ".y..", ".k.."],
};
const KEY_AT = 10; // the body row the key's top is at: its shaft enters the coat
const BACK = KEY.flat[0].length; // px the key sticks out behind: the grid is padded this much on both sides

/** A soldier's rows with the key in its back, the left side, padded so its feet stay in the middle. */
function keyed(rows: string[], bow: string[]) {
  return rows.map((row, y) => (bow[y - KEY_AT] ?? ".".repeat(BACK)) + row + ".".repeat(BACK));
}

/** A wind-up soldier's frames: `wind-<key>-<frame>` as the soldier's own with the key in, and `wind-<key>-turn-<0|1>`, standing
 * while the key turns. */
function windUp(key: string, frames: [string, string[]][]): [string, string[]][] {
  const standing = frames[0][1]; // the first march frame's feet, both down
  return [
    ...frames.map(([name, rows]): [string, string[]] => [`wind-${name}`, keyed(rows, KEY.flat)]),
    [`wind-${key}-turn-0`, keyed(standing, KEY.flat)],
    [`wind-${key}-turn-1`, keyed(standing, KEY.edge)],
  ];
}

export function nutcrackers() {
  const guard = (rows: string[]) => rows.map((row) => row.replace(/r/g, "X").replace(/R/g, "k")); // the late night's tougher soldiers wear black
  // The castle's Guards wear a crown for a hat's top and, grumpy, the King's colours: ice-blue coat and hat, the badge white.
  const crowned = (rows: string[]) => ["..k.kk.k..", ...rows.slice(1)];
  const royal = (rows: string[]) =>
    rows.map((row) => row.replace(/r/g, "S").replace(/R/g, "l").replace(/X/g, "l").replace(/y/g, "w"));
  const sets: [string, [string, string[]][]][] = [
    ["royal", soldier("royal", crowned(GRUMPY), CALM, MARCHING, royal)],
    ["royal-side", soldier("royal-side", crowned(SIDE), SIDE_CALM, STRIDING, royal)],
    ["nut", soldier("nut", GRUMPY, CALM, MARCHING)],
    ["nut-side", soldier("nut-side", SIDE, SIDE_CALM, STRIDING)],
    ["guard", soldier("guard", guard(GRUMPY), CALM, MARCHING)],
    ["guard-side", soldier("guard-side", guard(SIDE), SIDE_CALM, STRIDING)],
  ];
  return sets.flatMap(([key, frames]) => [...frames, ...windUp(key, frames)]);
}
