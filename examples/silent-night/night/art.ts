import { RIPPLE } from "./smiles";
import { festive } from "./trims";
import { bakeSky } from "./sky";
import Phaser from "phaser";
import { REACH } from "./chimneys";
import { carolers, humbugs, throwers } from "./humbugs";
import { newcomers } from "./newcomers";
import { scenery } from "./scenery";
import { SLICK_X, SLICK_Y } from "./icers";
import { huts } from "./huts";
import { signs } from "../home/signs";
import { general } from "./generals";
import { NOTE, choir } from "./choirs";
import { frost } from "./frosts";
import { colonel } from "./colonels";
import { floor } from "./floor";
import { SONG } from "./carolers";
import { nutcrackers } from "./nutcrackers";
import { woods } from "./woods";
import { elves } from "./elves";
import { kings } from "./kings";
import { BURST } from "./snowball";
import { CHIMES, bellsReach } from "./bells";
import { flakes, glow, snow } from "./snow";
import { toggles } from "./toggles";

// Pixel art drawn in code: one character per pixel, "." transparent. Everything has a dark outline
// so it reads on snow.
const PALETTE: Record<string, string> = {
  k: "#10141c", // outline
  r: "#c8423b", // cap, mittens
  R: "#8f2a25", // cap brim
  w: "#eef4f8", // beard, highlights
  n: "#e8a77f", // face
  N: "#d9805f", // nose
  c: "#e0796a", // cheek
  g: "#4a4f57", // wool tunic, darker than the snow so it reads as its own shape
  G: "#383c43", // tunic hem
  b: "#7a4e34", // felt boots
  f: "#2f6b3a", // fir
  F: "#1f4a2a", // fir shade
  s: "#eef4f8", // snow on branches
  S: "#a9bcd6", // snow in a tree's shade
  t: "#5a3a24", // trunk, bark
  T: "#3f2818", // bark grooves, wood rings
  W: "#a87850", // cut wood
  p: "#232f45", // footprint dent
  l: "#6d84a8", // footprint rim, lit snow
  o: "#26324a", // shadow
  h: "#6b7f6a", // Humbug fuzz
  H: "#4f604f", // Humbug shade
  j: "#7d7590", // lavender Humbug
  J: "#5c566b",
  q: "#8a7458", // brown Humbug
  Q: "#66553f",
  d: "#8a4248", // stormy red Humbug
  D: "#643039",
  z: "#f472b6", // calmed Humbug, glitter pink
  Z: "#c94f92",
  a: "#86e0b0", // the Northern lights' green
  u: "#d9a066", // cookie, gingerbread
  y: "#fde68a", // crumb, candle yellow, so loot reads on snow
  m: "#c8423b", // mug, the cap's red
  C: "#6b3e26", // cocoa
  X: "#1c2433", // nutcracker hat, black against the outline
};

// The Wichtel, a Finnish tonttu facing right: a tall red cap, under its brim a face with an eye, a rosy
// cheek and a round nose poking out, a bushy beard, grey sleeves with red mittens at his sides, a grey wool tunic and felt boots. The
// top row stays empty so the head can bob into it. Legs differ per frame.
const BODY = [
  "................",
  ".........kk.....",
  "........krk.....",
  ".......krrk.....",
  "......krrrk.....",
  "......krrrrk....",
  ".....krrrrrk....",
  ".....krrrrrrk...",
  "....krrrrrrrk...",
  "...kRRRRRRRRRk..",
  "...kwnnnnnknnk..",
  "...kwwnnnnncnNk.",
  "...kwwwwwwwwwk..",
  "..kgwwwwwwwwgk..",
  ".kggwwwwwwwwggk.",
  "krrkgwwwwwwgkrrk",
  "krrkggggggggkrrk",
  ".kk.kGGGGGGk.kk.",
];
const HEAD = 12; // rows 1 to 11 are the head: cap, brim and face
// The idle bob: the head one pixel up, the beard's top row stretched under it.
const BOB_UP = [...BODY.slice(1, HEAD), BODY[HEAD], ...BODY.slice(HEAD)];
const LEGS = {
  idle: ["...kbbk..kbbk...", "...kkkk..kkkk..."],
  stride: ["..kbbk....kbbk..", "..kkk......kkk.."],
};

const MUG = [".kkkkk...", "kCCCCCk..", "kmmmmmkkk", "kmwmmmk.k", "kmwmmmkkk", "kmmmmmk..", ".kkkkk..."];

const COOKIE = ["..kkk..", ".kuuuk.", "kuCuuuk", "kuuuCuk", "kuCuuuk", ".kuuuk.", "..kkk.."];
const CRUMB = [".kkkk..", "kyyyyk.", "kyuyyyk", "kyyyuyk", ".kuuuk.", "..kkk.."]; // a broken-off chunk, unlike the round cookie, snow and glints
const SPARKLE = ["..k..", ".kzk.", "kzwzk", ".kzk.", "..k.."]; // one glint of the glitter aura
const GLINT = [".z.", "zwz", ".z."]; // its twinkle: a small bright cross
const STAR = ["..k..", ".kyk.", "kyyyk", ".kyk.", "..k.."]; // one of the stars circling the dizzy General
const CARD = [
  "kkkkkkk",
  "kwwwwwk",
  "kwwrwwk",
  "kwrrrwk",
  "krrrrrk",
  "kwrrrwk",
  "kwwrwwk",
  "kwwwwwk",
  "kkkkkkk",
]; // the hut's fourth card: a diamond, never a first-aid cross

/** A bar filled to 1 to 7 eighths, `<key>-<eighths>`, on a dark track: red for grump points, yellow for a delivery. */
function bars(key: string, color: string): [string, string[]][] {
  const edge = "k".repeat(10);
  const bars: [string, string[]][] = [];
  for (let fill = 1; fill < 8; fill++) {
    bars.push([`${key}-${fill}`, [edge, `k${color.repeat(fill)}${"o".repeat(8 - fill)}k`, edge]]);
  }
  return bars;
}

const PRINT = ["lp", "pl"]; // one boot's dent, the size of his 2 px boots
const SHADOW = ["..oooooooo..", "oooooooooooo", "..oooooooo.."];
const BIG_SHADOW = [4, 1, 0, 1, 4].map(
  (edge) => ".".repeat(edge) + "o".repeat(28 - 2 * edge) + ".".repeat(edge),
); // the General's
const PUFF = ["w"];
const SMALL_BALL = [".kkk.", "kwwwk", "kwwSk", "kwSSk", ".kkk."]; // a snowball grump's snowball
const FLAKE = ["ww", "ww"]; // the cane's trail and the snowball's burst

function draw(scene: Phaser.Scene, key: string, rows: string[]) {
  const texture = scene.textures.createCanvas(key, rows[0].length, rows.length)!;
  const ctx = texture.getContext();
  rows.forEach((row, y) =>
    Array.from(row).forEach((char, x) => {
      if (!PALETTE[char]) return;
      ctx.fillStyle = PALETTE[char];
      ctx.fillRect(x, y, 1, 1);
    }),
  );
  texture.refresh();
}

// The touch stick in the game's style: a 1 px snow ring with a dark outline, and a filled knob.
function ring(scene: Phaser.Scene, key: string, radius: number, filled: boolean) {
  const size = 2 * radius + 5;
  const texture = scene.textures.createCanvas(key, size, size)!;
  const ctx = texture.getContext();
  const c = (size - 1) / 2;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const d = Math.hypot(x - c, y - c);
      const inside = filled ? d <= radius : Math.abs(d - radius) < 0.6;
      const edge = filled ? d <= radius + 1 : Math.abs(d - radius) < 1.6;
      if (!edge) continue;
      ctx.fillStyle = inside ? PALETTE.w : PALETTE.k;
      ctx.fillRect(x, y, 1, 1);
    }
  }
  texture.refresh();
}

// Where he stands to deliver: a candle-yellow ellipse on the snow, as wide as the chimney's reach.
function spot(scene: Phaser.Scene, key: string, [rx, ry]: [number, number], colour: string) {
  const texture = scene.textures.createCanvas(key, 2 * rx + 3, 2 * ry + 3)!;
  const ctx = texture.getContext();
  for (let y = 0; y <= 2 * ry + 2; y++) {
    for (let x = 0; x <= 2 * rx + 2; x++) {
      const d = Math.hypot((x - rx - 1) / rx, (y - ry - 1) / ry);
      if (Math.abs(d - 1) > 0.12) continue;
      ctx.fillStyle = PALETTE[colour];
      ctx.fillRect(x, y, 1, 1);
    }
  }
  texture.refresh();
}

// A patch of ice an ice guard's throw leaves, as wide as he slides on it: pale, with a few glints.
function slick(scene: Phaser.Scene) {
  const texture = scene.textures.createCanvas("slick", 2 * SLICK_X + 1, 2 * SLICK_Y + 1)!;
  const ctx = texture.getContext();
  for (let y = 0; y <= 2 * SLICK_Y; y++)
    for (let x = 0; x <= 2 * SLICK_X; x++) {
      const d = Math.hypot((x - SLICK_X) / SLICK_X, (y - SLICK_Y) / SLICK_Y);
      if (d > 1) continue;
      ctx.fillStyle = d > 0.9 ? PALETTE.w : (x + 2 * y) % 23 < 2 ? PALETTE.w : PALETTE.S;
      ctx.fillRect(x, y, 1, 1);
    }
  texture.refresh();
}

/** Every sprite set made in its own file: the woods, the grumps, the bosses, the elves and the icons. */
function sets(): [string, string[]][] {
  return [
    ...woods(),
    ...scenery(),
    ...humbugs(),
    ...carolers(),
    ...throwers(),
    ...newcomers(),
    ...festive(),
    ...nutcrackers(),
    ...general(),
    ...choir(),
    ...frost(),
    ...colonel(),
    ...elves(),
    ...kings(),
    ...toggles(),
  ];
}

/** Draws every code sprite into a texture, once per game: a restarted scene finds them made. */
export function bake(scene: Phaser.Scene, stickRadius: number) {
  if (scene.textures.exists("snow")) return;
  draw(scene, "wichtel-idle", [...BODY, ...LEGS.idle]);
  draw(scene, "wichtel-bob", [...BOB_UP, ...LEGS.idle]);
  draw(scene, "wichtel-stride", [...BODY, ...LEGS.stride]);
  for (const [key, rows] of sets()) draw(scene, key, rows);
  draw(scene, "mug", MUG);
  draw(
    scene,
    "mug-empty",
    MUG.map((row) => row.replace(/[Cmw]/g, ".").replace(/k/g, "l")),
  );
  draw(scene, "print", PRINT);
  draw(scene, "cookie", COOKIE);
  draw(scene, "crumb", CRUMB);
  draw(scene, "sparkle", SPARKLE);
  draw(scene, "glint", GLINT);
  draw(
    scene,
    "spark",
    GLINT.map((row) => row.replace(/z/g, "w")),
  ); // white, so a burst tints it
  draw(scene, "star", STAR);
  draw(scene, "note", NOTE);
  draw(scene, "card", CARD);
  draw(
    scene,
    "cookies",
    COOKIE.map((row) => `${row}.${row}`),
  ); // the more-cookies card: two side by side
  for (const [key, rows] of [...bars("bar", "r"), ...bars("warm", "y")]) draw(scene, key, rows);
  for (const [key, rows] of [...huts(), ...signs()]) draw(scene, key, rows);
  spot(scene, "spot", [REACH, REACH / 2], "y");
  spot(scene, "landing", [9, 5], "r"); // where a jumper will land
  slick(scene);
  draw(scene, "puff", PUFF);
  draw(scene, "flake", FLAKE);
  draw(scene, "snowball-small", SMALL_BALL);
  ring(scene, "ring", stickRadius, false);
  ring(scene, "knob", 4, true);
  ring(scene, "burst", BURST, false); // the snowball hug's burst, as wide as it reaches
  [7, 12, 16].forEach((radius, k) => ring(scene, `pop-${k}`, radius, false)); // a Toy parade's pop, growing
  ring(scene, "ripple", RIPPLE, false); // the finale's wave of smiles
  ring(scene, "song", SONG, false); // a singing caroler's song ring, where the Wichtel wades
  CHIMES.forEach((key, tier) => ring(scene, key, bellsReach(tier + 1), false)); // the jingle bells' ring, as wide as it reaches at each tier
  draw(scene, "shadow", SHADOW);
  draw(scene, "shadow-big", BIG_SHADOW);
  snow(scene);
  bakeSky(scene);
  for (const ground of ["village", "lake", "castle"] as const)
    snow(scene, ground === "village" ? "lanes" : ground, ground);
  floor(scene);
  flakes(scene);
  glow(scene);
}
