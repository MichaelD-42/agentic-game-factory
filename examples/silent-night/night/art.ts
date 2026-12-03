import Phaser from "phaser";
import { REACH } from "./chimneys";
import { humbugs } from "./humbugs";
import { huts } from "./huts";
import { general, nutcrackers } from "./nutcrackers";
import { woods } from "./woods";
import { elves } from "./elves";
import { BURST } from "./snowball";
import { speakers } from "./speaker";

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
  z: "#f472b6", // calmed Humbug, glitter pink
  Z: "#c94f92",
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
const CRUMB = ["..k..", ".kyk.", "kyyuk", ".kuk.", "..k.."]; // a glinting diamond, unlike the round cookie
const CANE = [
  "..kkkk..",
  ".krwwrk.",
  "krkkkkwk",
  "kwk..krk",
  "kkk..kwk",
  ".....krk",
  ".....kwk",
  ".....krk",
  ".....kwk",
  ".....kkk",
]; // a candy cane, red and white
const SPARKLE = ["..k..", ".kzk.", "kzwzk", ".kzk.", "..k.."]; // one glint of the glitter aura
const GLINT = [".z.", "zwz", ".z."]; // its twinkle: a small bright cross
const STAR = ["..k..", ".kyk.", "kyyyk", ".kyk.", "..k.."]; // one of the stars circling the dizzy General
const MITTEN = [
  ".kkkk...",
  "krrrrk..",
  "krrrrkkk",
  "krrrrkrk",
  "krrrrrrk",
  "kRRRRRk.",
  "kwwwwwk.",
  ".kkkkk..",
]; // the quick-hands card: his red mitten
const BOOT = ["..kkkk..", "..kbbk..", "..kbbk..", "..kbbk..", "..kbbkk.", ".kbbbbbk", "kbbbbbbk", ".kkkkkk."]; // the hut's quick boots: his felt boot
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
const HEAP = [".kk....", "kuuk...", "kuukkk.", ".kkuuuk", "..kuuuk", "...kkk."]; // the HUD's crumbs, a small heap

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
const PUFF = ["w"];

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

// Moonlit snow, seamless: night-blue base, curved drifts lit on top and shaded below,
// and sparkles, from a seeded generator so every load looks the same. Pixels wrap at the edges.
function snow(scene: Phaser.Scene) {
  const size = 512; // big enough that its repeat hides among the trees
  const texture = scene.textures.createCanvas("snow", size, size)!;
  const ctx = texture.getContext();
  ctx.fillStyle = "#4a5f80";
  ctx.fillRect(0, 0, size, size);
  const random = new Phaser.Math.RandomDataGenerator(["snow"]);
  const dot = (x: number, y: number, color: string) => {
    ctx.fillStyle = color;
    ctx.fillRect((x + size) % size, (y + size) % size, 1, 1);
  };
  for (let i = 0; i < 190; i++) {
    const x = random.between(0, size - 1);
    const y = random.between(0, size - 1);
    const length = random.between(10, 30);
    const height = random.between(1, 3);
    for (let d = 0; d < length; d++) {
      const lift = Math.round(Math.sin((Math.PI * d) / length) * height);
      dot(x + d, y - lift, "#6d84a8");
      dot(x + d, y - lift + 1, "#3d5070");
    }
  }
  for (let i = 0; i < 960; i++) {
    dot(random.between(0, size - 1), random.between(0, size - 1), i % 3 ? "#8ea3c4" : "#eef4f8");
  }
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
function spot(scene: Phaser.Scene, rx: number) {
  const ry = Math.round(rx / 2);
  const texture = scene.textures.createCanvas("spot", 2 * rx + 3, 2 * ry + 3)!;
  const ctx = texture.getContext();
  for (let y = 0; y <= 2 * ry + 2; y++) {
    for (let x = 0; x <= 2 * rx + 2; x++) {
      const d = Math.hypot((x - rx - 1) / rx, (y - ry - 1) / ry);
      if (Math.abs(d - 1) > 0.12) continue;
      ctx.fillStyle = PALETTE.y;
      ctx.fillRect(x, y, 1, 1);
    }
  }
  texture.refresh();
}

/** Draws every code sprite into a texture, once per game: a restarted scene finds them made. */
export function bake(scene: Phaser.Scene, stickRadius: number) {
  if (scene.textures.exists("snow")) return;
  draw(scene, "wichtel-idle", [...BODY, ...LEGS.idle]);
  draw(scene, "wichtel-bob", [...BOB_UP, ...LEGS.idle]);
  draw(scene, "wichtel-stride", [...BODY, ...LEGS.stride]);
  for (const [key, rows] of woods()) draw(scene, key, rows);
  for (const [key, rows] of humbugs()) draw(scene, key, rows);
  for (const [key, rows] of [...nutcrackers(), ...general(), ...elves(), ...speakers()])
    draw(scene, key, rows);
  draw(scene, "mug", MUG);
  draw(
    scene,
    "mug-empty",
    MUG.map((row) => row.replace(/[Cmw]/g, ".").replace(/k/g, "l")),
  );
  draw(scene, "print", PRINT);
  draw(scene, "cookie", COOKIE);
  draw(scene, "crumb", CRUMB);
  draw(scene, "heap", HEAP);
  draw(scene, "cane", CANE);
  draw(scene, "sparkle", SPARKLE);
  draw(scene, "glint", GLINT);
  draw(scene, "star", STAR);
  draw(scene, "mitten", MITTEN);
  draw(scene, "boot", BOOT);
  draw(scene, "card", CARD);
  draw(
    scene,
    "cookies",
    COOKIE.map((row) => `${row}.${row}`),
  ); // the more-cookies card: two side by side
  for (const [key, rows] of [...bars("bar", "r"), ...bars("warm", "y")]) draw(scene, key, rows);
  for (const [key, rows] of huts()) draw(scene, key, rows);
  spot(scene, REACH);
  draw(scene, "puff", PUFF);
  ring(scene, "ring", stickRadius, false);
  ring(scene, "knob", 4, true);
  ring(scene, "burst", BURST, false); // the snowball hug's burst, as wide as it reaches
  draw(scene, "shadow", SHADOW);
  snow(scene);
}
