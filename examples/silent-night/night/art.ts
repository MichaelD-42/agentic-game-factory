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
import { SONG } from "./carolers";
import { nutcrackers } from "./nutcrackers";
import { motion } from "./motion";
import { pack } from "./atlas";
import { PALETTE } from "./palette";
import { tonttu } from "./tonttu";
import { woods } from "./woods";
import { elves } from "./elves";
import { cups } from "./cups";
import { kings } from "./kings";
import { presents } from "./presents";
import { BURST } from "./snowball";
import { CHIMES, bellsReach } from "./bells";
import { flakes, glow } from "./snow";
import { toggles } from "./toggles";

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
      if (Math.abs(d - 1) * rx > 1.2) continue; // as fine a line whatever its size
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

/** A grumpy grump gets a pale rim round its outline, so a dark one reads on the night's snow; a calmed one glows already. */
function rimmed(sprites: [string, string[]][]): [string, string[]][] {
  return sprites.map(([key, rows]) => {
    if (key.endsWith("-calm")) return [key, rows];
    const pad = [".".repeat(rows[0].length + 2)];
    const grid = [...pad, ...rows.map((row) => `.${row}.`), ...pad];
    const ink = (x: number, y: number) => grid[y]?.[x] === "k";
    return [
      key,
      grid.map((row, y) =>
        Array.from(row, (c, x) =>
          c === "." && (ink(x - 1, y) || ink(x + 1, y) || ink(x, y - 1) || ink(x, y + 1)) ? "l" : c,
        ).join(""),
      ),
    ];
  });
}

/** Every sprite set made in its own file: the woods, the grumps, the bosses, the elves and the icons. */
function sets(): [string, string[]][] {
  return [
    ...tonttu(),
    ...woods(),
    ...scenery(),
    ...motion(),
    ...rimmed([...humbugs(), ...carolers(), ...throwers(), ...newcomers()]),
    ...festive(),
    ...nutcrackers(),
    ...general(),
    ...choir(),
    ...frost(),
    ...colonel(),
    ...elves(),
    ...kings(),
    ...presents(),
    ...cups(),
    ...toggles(),
  ];
}

/** Draws every code sprite into a texture, once per game: a restarted scene finds them made. */
/** The small things: what lies about, flies or marks a spot. */
function things(): [string, string[]][] {
  return [
    ["mug", MUG],
    ["print", PRINT],
    ["cookie", COOKIE],
    ["crumb", CRUMB],
    ["sparkle", SPARKLE],
    ["glint", GLINT],
    ["star", STAR],
    ["note", NOTE],
    ["card", CARD],
    ["puff", PUFF],
    ["flake", FLAKE],
    ["snowball-small", SMALL_BALL],
    ["shadow", SHADOW],
    ["shadow-big", BIG_SHADOW],
    ["spark", GLINT.map((row) => row.replace(/z/g, "w"))], // white, so a burst tints it
    ["cookies", COOKIE.map((row) => `${row}.${row}`)], // the more-cookies card: two side by side
    ...bars("bar", "r"),
    ...huts(),
    ...signs(),
  ];
}

export function bake(scene: Phaser.Scene, stickRadius: number) {
  if (scene.textures.exists("sprites")) return;
  pack(scene, [...sets(), ...things()]);
  spot(scene, "spot", [REACH, REACH / 2], "y");
  spot(scene, "landing", [9, 5], "r"); // where a jumper will land
  slick(scene);
  ring(scene, "ring", stickRadius, false);
  ring(scene, "knob", 4, true);
  ring(scene, "burst", BURST, false); // the snowball hug's burst, as wide as it reaches
  [7, 12, 16].forEach((radius, k) => ring(scene, `pop-${k}`, radius, false)); // a Toy parade's pop, growing
  ring(scene, "ripple", RIPPLE, false); // the finale's wave of smiles
  ring(scene, "song", SONG, false); // a singing caroler's song ring, where the Wichtel wades
  CHIMES.forEach((key, tier) => ring(scene, key, bellsReach(tier + 1), false)); // the jingle bells' ring, as wide as it reaches at each tier
  bakeSky(scene);
  flakes(scene);
  glow(scene);
}
