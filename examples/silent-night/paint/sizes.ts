import type { Layer } from "./brush";

type Picture = [key: string, paint: (l: Layer) => void, scale?: number];

/** How many times bigger than they are painted these stand beside the Wichtel, by kind: a house's door about reaches his cap. */
const SIZES: [number, string][] = [
  [1.9, "igloo ferris"],
  [1.8, "chapel chalet cottage hut-decked hut-lit sauna"],
  [1.7, "gingerbread"],
  [1.6, "booth crag icefall lift bulbpole pyramid wishwell fishtent cart lamp oven pipes signpost stall"],
  [
    1.5,
    "treesale cairn gate skirack ibex banner boat canoe crate shelf startree heartsign cookietrain table trolley statue throne train xmas-tree",
  ],
  [
    1.4,
    "roaster organ branch hollow roots runestone barrels brazier bush cake chair flour canes tray advent yulelog fence gears lever log log-short pillar pillar-short ruin sled stump well woodpile",
  ],
  [
    1.3,
    "spyglass rescuer barreltable candlestump fairyring fern glowcaps picnic fishrack bench campfire candles crystals feeder mailbox reeds robot rocker snowfort warning",
  ],
  [1.2, "sheep marmot treehouse angler armour catch blocks hole jack stool toys"],
];
const BY_KIND = new Map(
  SIZES.flatMap(([size, kinds]) => kinds.split(" ").map((kind) => [kind, size] as const)),
);

/** A picture at its size in the night; its key's look and frame, `-2~1`, tell nothing of it. */
export const sized = ([key, paint, scale]: Picture): Picture => [
  key,
  paint,
  scale ?? BY_KIND.get(key.replace(/(-(\d|bare|edged|dusted|snowy|covered))?(~\d)?$/, "")) ?? 1,
];
