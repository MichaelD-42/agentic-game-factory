// His cocoa in the HUD (palette in palette.ts): a mug with two marshmallows and a heart, and an empty one.

const FULL = [
  "...kkkk.kkk.....",
  "..kwwwSkwwSk....",
  ".kkwwSkwwwSkk...",
  "kCCkkCCkkkCCCk..",
  "kkkkkkkkkkkkkk..",
  "kemmmmmmmmmmRkk.",
  "kemwwmmwwmmmRkkk",
  "kewwwwwwwwmmRk.k",
  "kemwwwwwwmmmRk.k",
  "kemmwwwwmmmmRkkk",
  "kemmmwwmmmmmRkk.",
  "kemmmmmmmmmRRk..",
  ".keemmmmmmRRk...",
  "..kkkkkkkkkk....",
];
const EMPTY = [
  "................",
  "................",
  "................",
  "llllllllllllll..",
  "lppppppppppppl..",
  "lppppppppppppll.",
  "lppppppppppppl.l",
  "lppppppppppppl.l",
  "lppppppppppppl.l",
  "lppppppppppppl.l",
  "lppppppppppppll.",
  "lppppppppppppl..",
  ".lppppppppppl...",
  "..llllllllll....",
];

export const cups = (): [string, string[]][] => [
  ["mug-big", FULL],
  ["mug-big-empty", EMPTY],
];
