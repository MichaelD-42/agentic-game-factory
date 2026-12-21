// The baby animals beside the woods' hares and the lake's penguins, and the fox who chases his tail (variants.ts draws the outlines).
import { drawn } from "./variants";

const LEVERET = ["....w.w", "....wcw", "...wwwkw", ".wwwwwwN", "wwwwwwS", ".SS..S"];
const CHICK = [
  "..SSSS",
  ".SSSSSS",
  ".SwwwwS",
  ".SwkwkS",
  ".SSyySS",
  "SSwwwwSS",
  "S.wwww.S",
  "..wwww",
  "..yy.yy",
];
const RUNS = [
  [
    "...........u..u",
    "..uuuu.....uuuu",
    ".uuuuuu...uuukuu",
    "wwu..uuuuuuuuuwwk",
    "ww....uuuuuuuuww",
    ".......uuuuuuww",
    "......uW..Wuu",
    ".....kk....kk",
  ],
  [
    ".wwu.......u..u",
    "wwuuuu.....uuuu",
    "wuuuuuu...uuukuu",
    ".....uuuuuuuuuwwk",
    "......uuuuuuuuww",
    ".......uuuuuuww",
    "........uWWu",
    ".........kk",
  ],
];
const SITS = [
  "....u...u",
  "....uuuuu",
  "...uukuukuu".slice(0, 10),
  "...uwwkwwu",
  "....uwwwu",
  "...uuwwwuu",
  "uu.uuwwwuu",
  "wuuuuwwwuu",
  "wwuuuk.kuu",
];

export const FOX = {
  "fox-0": drawn(RUNS[0]),
  "fox-0~1": drawn(RUNS[1]),
  "fox-0~2": drawn(SITS),
  "fox-1": drawn(RUNS[0], { u: "w", w: "S", W: "S" }), // an Arctic one
  "fox-1~1": drawn(RUNS[1], { u: "w", w: "S", W: "S" }),
  "fox-1~2": drawn(SITS, { u: "w", w: "S" }),
};

export const young = (): [string, string[]][] => [
  ["leveret", drawn(LEVERET)],
  ["chick", drawn(CHICK)],
];
