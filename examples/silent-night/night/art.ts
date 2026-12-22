import { COUNTER } from "./sauna";
import { RIPPLE } from "./smiles";
import { festive } from "./trims";
import { bakeSky } from "./sky";
import Phaser from "phaser";
import { REACH } from "./chimneys";
import { SLICK_X, SLICK_Y } from "./icers";
import { huts } from "./huts";
import { SONG } from "./carolers";
import { pack } from "./atlas";
import { PALETTE } from "./palette";
import { trinkets } from "./trinkets";
import { cups } from "./cups";
import { BODY } from "./bump";
import { DRUMMING } from "./horde";
import { BIG } from "./frostgrump";
import { BURST } from "./snowball";
import { CHIMES, bellsReach } from "./bells";
import { flakes, glow } from "./snow";
import { toggles } from "./toggles";

/** A bar filled to 1 to 7 eighths, `<key>-<eighths>`, on a dark track: red for grump points, yellow for a delivery. */
function bars(key: string, color: string): [string, string[]][] {
  const edge = "k".repeat(10);
  const bars: [string, string[]][] = [];
  for (let fill = 1; fill < 8; fill++) {
    bars.push([`${key}-${fill}`, [edge, `k${color.repeat(fill)}${"o".repeat(8 - fill)}k`, edge]]);
  }
  return bars;
}

const SHADOW = ["..oooooooo..", "oooooooooooo", "..oooooooo.."];
const BIG_SHADOW = [12, 5, 2, 0, 2, 5, 12].map(
  (edge) => ".".repeat(edge) + "o".repeat(52 - 2 * edge) + ".".repeat(edge),
); // a boss's
const PUFF = ["w"];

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

const SNOWY = ["#ffffff", "#d5e1ee", "#a9bcd6"];
const LILAC = ["#e8dcf4", "#a89ac4", "#7d6f9c"];
const EMBER = ["#ffd8c0", "#f08a5c", "#c8503c"];
const GOLDEN = ["#fffbe0", "#fde68a", "#f0c050"];
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

/** A wave running outwards: bright at its front, `tones` thinning out behind it. */
function wave(scene: Phaser.Scene, key: string, radius: number, tones: string[]) {
  const size = 2 * radius + 3;
  const texture = scene.textures.createCanvas(key, size, size)!;
  const ctx = texture.getContext();
  const deep = Math.min(9, radius * 0.6); // px behind its front it reaches
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      const behind = (radius - Math.hypot(x - radius - 1, y - radius - 1)) / deep;
      if (behind < -0.1 || behind > 1) continue;
      if (behind > 0.2 && behind > (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16) continue;
      ctx.fillStyle = tones[Math.min(2, Math.floor(Math.max(0, behind) * 3.5))];
      ctx.fillRect(x, y, 1, 1);
    }
  texture.refresh();
}

// Where he stands to deliver: a candle-yellow ellipse on the snow, as wide as the chimney's reach.
function spot(scene: Phaser.Scene, key: string, [rx, ry]: [number, number], colour: string, filled = false) {
  const texture = scene.textures.createCanvas(key, 2 * rx + 3, 2 * ry + 3)!;
  const ctx = texture.getContext();
  for (let y = 0; y <= 2 * ry + 2; y++) {
    for (let x = 0; x <= 2 * rx + 2; x++) {
      const d = Math.hypot((x - rx - 1) / rx, (y - ry - 1) / ry);
      const line = Math.abs(d - 1) * rx <= 1.2; // as fine whatever its size
      if (!line && !(filled && d < 1 && (x + 2 * y) % 4 === 0)) continue;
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
      const lit = 0.75 - y / (3 * SLICK_Y) + (BAYER[(y & 3) * 4 + (x & 3)] - 7.5) / 34; // paler at its far side
      const glare = (x + 2 * y) % 23 < 2 && d < 0.8;
      ctx.fillStyle =
        d > 0.93 ? "#5f86b8" : d > 0.84 || glare ? "#ffffff" : lit > 0.55 ? "#bcd8f0" : "#8fb4dc";
      ctx.fillRect(x, y, 1, 1);
    }
  texture.refresh();
}

/** Every sprite set made in its own file: the bosses, the elves' and the grumps' things and the icons. */
function sets(): [string, string[]][] {
  return [...festive(), ...trinkets(), ...cups(), ...toggles()];
}

/** Draws every code sprite into a texture, once per game: a restarted scene finds them made. */
/** The small things: what lies about, flies or marks a spot. */
function things(): [string, string[]][] {
  return [
    ["puff", PUFF],
    ["shadow", SHADOW],
    ["aim", [".kk.", "krrk", "krrk", ".kk."]], // a dot of a charger's line
    ["shadow-big", BIG_SHADOW],
    ...bars("bar", "r"),
    ...huts(),
  ];
}

export function bake(scene: Phaser.Scene, stickRadius: number) {
  if (scene.textures.exists("sprites")) return;
  pack(scene, [...sets(), ...things()]);
  spot(scene, "spot", [REACH, REACH / 2], "y");
  spot(scene, "counter", [COUNTER, COUNTER / 2], "y"); // before the cocoa stand
  spot(scene, "landing", [9, 5], "r", true); // where a jumper will land
  spot(scene, "target", [BIG + BODY, (BIG + BODY) / 2], "r", true); // and a boss's big snowball, as wide as it hits
  slick(scene);
  ring(scene, "ring", stickRadius, false);
  ring(scene, "knob", 4, true);
  wave(scene, "burst", BURST, SNOWY); // the snowball hug's burst, as wide as it reaches
  [10, 16, 22].forEach((radius, k) => wave(scene, `pop-${k}`, radius, SNOWY)); // a Toy parade's pop, growing
  wave(scene, "ripple", RIPPLE, SNOWY); // the finale's wave of smiles
  wave(scene, "song", SONG, LILAC); // a singing caroler's song ring, where the Wichtel wades
  wave(scene, "drumming", DRUMMING, EMBER); // inside it the Drummer hurries the grumps
  CHIMES.forEach((key, tier) => wave(scene, key, bellsReach(tier + 1), GOLDEN)); // the jingle bells' ring, as wide as it reaches at each tier
  bakeSky(scene);
  flakes(scene);
  glow(scene);
}
