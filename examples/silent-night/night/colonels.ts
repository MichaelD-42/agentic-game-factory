// The Clockwork Colonel's pixel art (palette in art.ts): the General's 28x44 px nutcracker in a fir-green coat, a gold key in
// his back and a toy cannon in his right hand. The frames are padded PAD px each side for the key and the cannon's puff.
import { over } from "./choirs";
import { pink, pose } from "./generals";

const PAD = 16; // px each side of his 28 px body
const BODY = 28;
const KEY = {
  flat: [
    ".kkkk...",
    "kyyyyk..",
    "kykkyk..",
    "kyyyykkk",
    "kyyyyyyy", // the shaft, into his back
    "kyyyykkk",
    "kykkyk..",
    "kyyyyk..",
    ".kkkk...",
  ],
  edge: [
    "..kk....",
    "..ky....",
    "..ky....",
    "..kykkkk",
    "..kyyyyy",
    "..kykkkk",
    "..ky....",
    "..ky....",
    "..kk....",
  ],
};
const KEY_Y = 27; // the row the key's top is at: beside his collar
const CANNON = [
  "kkkkkkkkkkkk",
  "kGggggggggkk",
  "kgwwwwwwwwgk", // a polished barrel
  "kGGGGGGGGGGk",
  "kkkkkkkkkkkk",
  "...kbbk.....", // its little wooden carriage, in his hand
  "...kkkk.....",
];
const CANNON_X = PAD + BODY - 6; // held out at his right side
const CANNON_Y = 30;
const PUFF = [
  ["..ww.", ".wwww", "wwwww", ".wwww", "..ww."],
  [".w..w", "ww.ww", "w.w.w", "ww.ww", ".w..w"],
]; // the cork's puff of smoke at the muzzle, then thinning
const SPARK = ["y", "w"]; // the fuse's spark over the cannon's back as he telegraphs
const RECOIL = 2; // px the cannon kicks back as it fires

/** His coat, hat plume and trousers' stripe in fir green instead of the General's red. */
const green = (rows: string[]) => rows.map((row) => row.replace(/r/g, "f").replace(/R/g, "F"));

type Face = Parameters<typeof pose>[0];
type Look = {
  key?: keyof typeof KEY; // the key's bow flat or edge-on
  cannon?: boolean; // held, or put down to wave
  puff?: number; // the PUFF frame at the muzzle as it fires, -1 for none
  spark?: boolean; // on the fuse
  calm?: boolean; // pink
  waves?: boolean;
};

/** A frame: his face and feet, and the rest as `look` says. */
function frame(face: Face, legs: number, look: Look = {}) {
  const { key = "flat", cannon = true, puff = -1, spark = false, calm = false, waves = false } = look;
  const body = (calm ? pink(pose(face, legs, waves)) : pose(face, legs, waves)).map(
    (row) => ".".repeat(PAD) + row + ".".repeat(PAD),
  );
  const rows = over(green(body), KEY[key], PAD - KEY.flat[0].length, KEY_Y);
  return cannon ? armed(rows, puff, spark) : rows;
}

/** The cannon in his hand, kicked back with PUFF frame `puff` at its muzzle as it fires (-1 for none), a spark on its fuse. */
function armed(body: string[], puff: number, spark: boolean) {
  const x = CANNON_X - (puff >= 0 ? RECOIL : 0);
  let rows = over(body, CANNON, x, CANNON_Y);
  if (puff >= 0) rows = over(rows, PUFF[puff], x + CANNON[0].length, CANNON_Y);
  if (spark) rows = over(rows, SPARK, x + 1, CANNON_Y - 2);
  return rows;
}

/** Every frame, under the keys `look` in crowd.ts asks a boss for: `colonel-<frame>`. */
export function colonel(): [string, string[]][] {
  const march = (["grumpy", "blink", "chomp"] as const).flatMap((face) =>
    [0, 1, 2].map((legs): [string, string[]] => [`colonel-${face}-${legs}`, frame(face, legs)]),
  );
  return [
    ...march,
    ["colonel-warn-0", frame("chomp", 1, { spark: true })], // he stomps and lights the fuse
    ["colonel-warn-1", frame("grumpy", 0)],
    ["colonel-warn-2", frame("chomp", 2, { spark: true })],
    ["colonel-warn-3", frame("grumpy", 0)],
    ["colonel-lean-0", frame("chomp", 0, { puff: 0 })], // the cork flies
    ["colonel-lean-1", frame("chomp", 0, { puff: 1 })],
    ["colonel-dizzy-0", frame("dizzy", 0, { key: "flat" })], // open: his key turns
    ["colonel-dizzy-1", frame("dizzy", 0, { key: "edge" })],
    ["colonel-calm-0", frame("calm", 0, { calm: true })],
    ["colonel-calm-1", frame("happy", 0, { calm: true, cannon: false, waves: true })],
    ["colonel-calm-2", frame("happy", 1, { calm: true, cannon: false, waves: true })],
  ];
}
