// The delivery's present, as it waits at the sleigh and as he carries it, and the crashed sleigh (palette in palette.ts).

import { grid, outlined, sleighAt } from "./kings";

/** At the sleigh: as big as he is, for it is what the night is about. */
const WAITING = [
  "....kkkk...kkkk....",
  "...kwyyyk.kyyyuk...",
  "..kwykkyykyykkyuk..",
  "..kyk..kyyyk..kuk..",
  "..kyykkyywyykkyuk..",
  "...kyyyyuyuyyyuk...",
  ".kkkkkkkyyykkkkkkk.",
  "keeeeeekwyukeeeerrk",
  "kerrrrrkwyukrrrrrRk",
  "kRRRRRRkyyukRRRRRRk",
  ".kkkkkkkkkkkkkkkkk.",
  ".keerrrkwyukrrrrRk.",
  ".kerwrrkwyukrrwrRk.",
  ".kerrrrkwyukrrrrRk.",
  ".kkkkkkkwyukkkkkkk.",
  ".kwyyyyyyyyyyyyyuk.",
  ".kkkkkkkyyukkkkkkk.",
  ".kerrrrkwyukrrrrRk.",
  ".kerwrrkwyukrrwRRk.",
  ".krrrRRkyuukRRRRRk.",
  ".kkkkkkkkkkkkkkkkk.",
];
/** On his back, over the warm bar and into the chimney. */
const CARRIED = [
  "..kkk...kkk..",
  ".kyyyk.kyyuk.",
  ".kykyykyykuk.",
  ".kkyyywyyykk.",
  "kkkkkyyykkkkk",
  "keeekwyukerrk",
  "kRRRkyyukRRRk",
  "kkkkkkkkkkkkk",
  ".kerkwyukrRk.",
  ".kyyyyyyyyuk.",
  ".kerkwyukrRk.",
  ".krRkyuukRRk.",
  ".kkkkkkkkkkk.",
];

const W = 52;
const H = 36;
const CUT = 18; // px of Santa's flying sleigh left out of its middle, or it dwarfs the houses
const STEPS = 4; // px along it to each px its nose dips
/** [middle x, half width, height] of the drifts it ploughed up, its nose deep in the first. */
const DRIFTS = [
  [12, 12, 13],
  [30, 13, 7],
  [44, 7, 5],
];

function drift(x: number, y: number) {
  for (const [middle, half, high] of DRIFTS) {
    const up = (H - y) / high;
    if (Math.hypot((x + 0.5 - middle) / half, up) <= 1)
      return up > 0.45 - (middle - x) / half / 3 ? "w" : "S";
  }
  return ".";
}

/** The sleigh on its nose in the snow. */
function wreck() {
  const body = outlined(
    grid(W, H, (x, y) => sleighAt(x < 24 ? x : x + CUT, y - 8 - Math.floor((W - x) / STEPS))),
  );
  return outlined(grid(W, H, drift)).map((row, y) =>
    Array.from(row, (snow, x) => (snow === "." ? body[y][x] : snow)).join(""),
  );
}

export function presents(): [string, string[]][] {
  return [
    ["gift", CARRIED],
    ["gift-big", WAITING],
    ["sleigh", wreck()],
  ];
}
