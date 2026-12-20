// Night 3's seals, each in its hole in the ice, with the frames of its dive (palette in palette.ts).
import { drawn } from "./variants";

const SEAL = [
  "...............SSSS",
  "..............SSSSSS",
  "..............SkSSkS",
  ".............SSSkkSSw",
  "...........SSSSSSSSS",
  "l.l.....SSSSSSSSSS",
  "lll..SSSSSSSSSSSSl",
  ".llSSSSSSSSSSSSSSl",
  "..lllSSSSSSSSlSSSl",
  "....lllllllll.lll.l",
];
const WATER = [
  "....wwwwwwwwwwwwwwww....",
  "..wwkkkkkkkkkkkkkkkkww..",
  ".wkkXXXXXXXXXXXXXXXXkkw.",
  "wkXXooooooooooooooooXXkw",
  "wkXoooollooooooolloooXkw",
  "wkXXooooooooooooooooXXkw",
  ".wkkXXXXXXXXXXXXXXXXkkw.",
  "..wwkkkkkkkkkkkkkkkkww..",
  "....wwwwwwwwwwwwwwww....",
];
const SUNK = [0, 4, 8, 13]; // px a seal is under in each frame of its dive
const LINE = 4; // px of its hole's front the water hides it behind

/** A seal in its hole, then `~1` to `~3` as it dives. */
function dives(name: string, rows: string[], swap: Record<string, string> = {}) {
  const seal = drawn(rows, swap);
  const height = seal.length + LINE;
  return Object.fromEntries(
    SUNK.map((sunk, k): [string, string[]] => [
      k ? `${name}~${k}` : name,
      Array.from({ length: height }, (_, y) => {
        const water = WATER[y - (height - WATER.length)] ?? ".".repeat(WATER[0].length);
        const body = y < height - LINE ? (seal[y - sunk] ?? "").padEnd(water.length, ".") : "";
        return Array.from(water, (char, x) => ((body[x] ?? ".") === "." ? char : body[x])).join("");
      }),
    ]),
  );
}

/** Both seals' frames by texture key. */
export const SEALS: Record<string, string[]> = {
  ...dives("seal-0", SEAL),
  ...dives("seal-1", SEAL, { S: "q", l: "Q" }),
};
