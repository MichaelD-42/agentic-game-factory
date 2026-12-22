import { king } from "./beasts";
import { helpers } from "./helpers";
import { LOOKS, type Look, grump } from "./grump";
import type { Frame } from "./tones";
import { gift } from "./things";
import { type Pose as Standing, wichtel } from "./wichtel";

// The title's figures, painted as the nights paint them, only bigger: the crowd, the King and the Wichtel, beside the elves of helpers.ts.

/** A frame's size, how far the design's (0, 0) lies in it, and how many frames a row holds. */
export type Box = { w: number; h: number; x: number; y: number; across: number };

/** The crowd from the back row to the front, as home/crowd.ts stands them: how big each is painted, its look and how tough it is. */
const CROWD: [size: number, look: number, tough: number][] = [
  [1.75, 0, 1],
  [1.75, 14, 1],
  [1.75, 5, 1],
  [1.75, 3, 1],
  [1.75, 12, 1],
  [1.75, 2, 1],
  [1.75, 1, 1],
  [2.35, 10, 2],
  [2.35, 6, 1],
  [2.35, 2, 2],
  [2.35, 15, 1],
  [2.35, 9, 2],
  [2.9, 7, 1],
  [2.9, 3, 3],
  [2.9, 4, 2],
  [2.9, 13, 3],
];
const MOODS: Look[] = [
  {},
  { mood: "blink" },
  { mood: "smile", joy: true },
  { mood: "smile", joy: true, frame: 1 },
];
const crowd = MOODS.flatMap((mood) =>
  CROWD.map(([z, look, tough]): Frame => [z, (b) => grump(b, { ...LOOKS[look], tough, ...mood })]),
);

const POSES: Standing[] = [
  {},
  { tip: 1.4, nod: 0.67 },
  { tip: 2.8, nod: 0.67 },
  { tip: -1.4 },
  { blink: true },
  { arm: "back", tip: -3 },
  { arm: "up", tip: 4, nod: 1.34 },
];

export const CAST: [name: string, box: Box, frames: Frame[]][] = [
  ["elves", { w: 100, h: 110, x: 50, y: 100, across: 5 }, helpers],
  ["crowd", { w: 96, h: 104, x: 48, y: 98, across: CROWD.length }, crowd],
  [
    "king",
    { w: 160, h: 184, x: 80, y: 176, across: 3 },
    (["grumpy", "blink", "chomp"] as const).map((face): Frame => [2.2, (b) => king(b, { face })]),
  ],
  [
    "wichtel",
    { w: 156, h: 186, x: -87, y: -87, across: POSES.length },
    POSES.map((pose): Frame => [1.5, (b) => wichtel(b, pose)]),
  ],
  [
    "gifts",
    { w: 120, h: 24, x: 0, y: 22, across: 1 },
    [
      [
        1.5,
        (b) => {
          gift(b, [9, -1], [11, 9], "1f4a7a 3f78b8 8fbfe8", "fde68a");
        },
      ],
    ],
  ],
];
