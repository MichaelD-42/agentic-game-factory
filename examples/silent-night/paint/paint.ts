// Paints the game's big pictures and writes them where the game loads them, so `git diff` shows what a change did.
// Run `bun examples/silent-night/paint/paint.ts`; needs ImageMagick (`magick`) on PATH. It prints each picture's
// name, size and corner in device pixels, the numbers the scenes place it by.
import { execFileSync } from "node:child_process";
import { join } from "node:path";
import { type C, heart, hex, Layer, layer, part, ramp, view } from "./brush";
import { back, front, middle } from "./humbugs";
import { cat, flames } from "./hearth";
import { choirmaster, king } from "./beasts";
import { type Box, CAST } from "./cast";
import type { Frame } from "./tones";
import { COLONEL, GENERAL } from "./court";
import { officer } from "./officer";
import { frostGrump } from "./rime";
import { cookies, halo, lantern, LX, LY, wichtel } from "./wichtel";
import { elves } from "./elves";
import { flakes, sleigh, word } from "./logo";
import { aurora, far } from "./sky";
import { king as coverKing } from "./king";
import { land } from "./road";
import { light, near } from "./land";
import { pane } from "./window";
import { baker } from "./baker";
import { PLACE } from "./places";
import { room } from "./room";
import { sheet } from "./sheet";

type Paint = (l: Layer) => void;

/** The corners of what is painted on `l`: left, top, right, bottom. */
function bounds(l: Layer) {
  let [a, b, c, d] = [view.w, view.h, 0, 0];
  for (let i = 0; i < l.px.length; i++) {
    if (l.px[i] < 0) continue;
    const x = i % view.w,
      y = Math.floor(i / view.w);
    [a, b, c, d] = [Math.min(a, x), Math.min(b, y), Math.max(c, x + 1), Math.max(d, y + 1)];
  }
  return [a, b, c, d];
}
/** Writes `pixels`, RGBA bytes, as `name`.webp, lossless. */
function write(pixels: Uint8Array, w: number, h: number, name: string, scale = 100) {
  const raw = ["-size", `${w}x${h}`, "-depth", "8", "rgba:-", "-sample", `${scale}%`];
  const file = join(import.meta.dirname, "..", `${name}.webp`);
  execFileSync("magick", [...raw, "-define", "webp:lossless=true", file], { input: pixels });
}
function save(l: Layer, name: string, { crop = true, scale = 100 } = {}) {
  const [a, b, c, d] = crop ? bounds(l) : [0, 0, view.w, view.h];
  const w = c - a,
    h = d - b,
    out = new Uint8Array(w * h * 4);
  for (let i = 0; i < w * h; i++) {
    const p: C = l.px[(Math.floor(i / w) + b) * view.w + (i % w) + a];
    if (p >= 0) out.set([p >> 16, (p >> 8) & 255, p & 255, 255], i * 4);
  }
  write(out, w, h, name, scale);
  console.log(name, w, h, a - Math.round(view.ox * view.z), b - Math.round(view.oy * view.z));
}
/** Frames that lie over each other, `across` to a row, as home/title.ts cuts them apart again. */
function strip(name: string, { w, h, x, y, across }: Box, frames: Frame[]) {
  const wide = w * across;
  const out = new Uint8Array(wide * h * Math.ceil(frames.length / across) * 4);
  frames.forEach(([z, paint], k) => {
    Object.assign(view, { z, seed: 7 });
    size(w, h, x / z, y / z);
    layer(paint).px.forEach((c, i) => {
      if (c < 0) return;
      const at = (Math.floor(k / across) * h + Math.floor(i / w)) * wide + (k % across) * w + (i % w);
      out.set([c >> 16, (c >> 8) & 255, c & 255, 255], at * 4);
    });
  });
  write(out, wide, out.length / wide / 4, name);
}
/** Sets the picture's size and where its design (0, 0) lies in it. */
const size = (w: number, h: number, ox = 0, oy = 0) => Object.assign(view, { w, h, ox, oy });
/** A layer that holds only the light `paint` adds to a blank box. */
const lightOnly = (box: [number, number, number, number], paint: Paint) =>
  layer((l) => {
    l.fill(...box, () => 0);
    paint(l);
    l.px = l.px.map((p) => p || -1);
  });

function cover() {
  size(320, 180);
  Object.assign(view, { z: 1, foe: 0, split: false, seed: 7 });
  const b = new Layer();
  far(b, 0, 320, 0, 180);
  sleigh(b, 208, 26);
  coverKing(b);
  near(b, 0, 320, 180);
  light(b, LX - 4, 165);
  back(b);
  middle(b);
  halo(b);
  front(b);
  elves(b);
  wichtel(b);
  lantern(b);
  cookies(b, [
    [172, 112, 5],
    [190, 121, 5],
    [208, 133, 5],
  ]);
  word(b, "SILENT", [14, 5], 4);
  word(b, "NIGHT", [25, 39], 4);
  flakes(b, 90);
  save(b, "cover", { crop: false, scale: 200 });
}

const cookie: Paint = (l) =>
  part(l, (k) => {
    k.ball([10, 10], [5, 5], ramp("8a5a38 b87f48 dba56c f5cc8e"));
    for (const [a, c] of [
      [-2.4, -1.4],
      [0.8, 1.8],
      [1.8, -2.4],
      [-1.8, 1.8],
      [2.8, 0.4],
    ])
      k.dot(10 + a, 10 + c, hex("4a2a18"), 1.2);
  });
/** The title scene's layers, at 1.5 device pixels, the King and his crowd moved to the right. */
function title() {
  const shot = (name: string, l: Layer, crop = true) => save(l, `home/title/${name}`, { crop });
  Object.assign(view, { z: 1.5, foe: 20, split: true, seed: 7 });
  size(960, 960, 160, 260);
  const sky = layer((l) => far(l, -160, 480, -260, 140));
  view.h = 630;
  shot("far", sky, false);
  view.h = 960;
  shot(
    "aurora",
    lightOnly([-160, -60, 210, 100], (l) => aurora(l, -160, 210)),
  );
  view.oy = 220;
  shot(
    "near",
    layer((l) => near(l, -160, 480, 420)),
  );
  size(700, 420, 40, 40);
  shot(
    "light",
    lightOnly([70, 140, 225, 190], (l) => light(l, LX - 12, 180.5)),
  );
  shot("halo", lightOnly([LX - 42, LY - 38, LX + 44, LY + 48], halo));
  const figures: [string, Paint][] = [
    ["sleigh", (l) => sleigh(l, 0, 10)],
    ["lantern", lantern],
    ["title", (l) => (word(l, "SILENT", [14, 5], 4), word(l, "NIGHT", [25, 39], 4))],
    ["title-de", (l) => (word(l, "STILLE", [14, 5], 4), word(l, "NACHT", [20, 39], 4))],
    ["cookie", cookie],
    ["heart", (l) => part(l, (k) => heart(k, 0, 0))],
  ];
  for (const [name, paint] of figures) shot(name, layer(paint));
  for (const [name, box, frames] of CAST) strip(`home/title/${name}`, box, frames);
}

/** The bosses' busts, 130x118 each, their middle at (65, 60). */
function bosses() {
  Object.assign(view, { foe: 0, split: false });
  const bust = (name: string, z: number, low: number, paint: Paint) => {
    Object.assign(view, { z, seed: 11 });
    size(130, 118, 65 / z, low / z);
    save(layer(paint), `night/bosses/${name}`);
  };
  bust("general", 1.8, 150, (l) => officer(l, { ...GENERAL, face: "grumpy" }));
  bust("choir", 1.8, 150, (l) => choirmaster(l, {}));
  bust("frost", 1.8, 142, (l) => frostGrump(l, {}));
  bust("colonel", 1.8, 150, (l) => officer(l, { ...COLONEL, face: "grumpy", key: "flat" }));
  bust("baker", 1.35, 122, (l) => baker(l, { tool: "up" }));
  bust("king", 1.8, 146, (l) => king(l, {}));
}

/** The hut's room, 960x960 around the end card's centre, and the road with its six places. */
function rooms() {
  const at = (...box: [number, number, number, number]) => {
    size(...box);
    view.seed = 5;
  };
  const shot = (name: string, paint: Paint, crop = true) =>
    save(layer(paint), `home/rooms/${name}`, { crop });
  at(960, 960, 480, 240);
  shot("room", room, false);
  at(120, 120, -80, 70);
  shot("window", pane);
  at(60, 50, 190, -54);
  for (const f of [0, 1, 2]) shot(`fire-${f}`, (l) => flames(l, f));
  at(40, 24, 20, 20);
  shot("cat-0", (l) => cat(l, false));
  shot("cat-1", (l) => cat(l, true));
  at(960, 660, 480, 14);
  shot("land", land, false);
  at(76, 84, 2, 10);
  for (const [k, paint] of PLACE.entries()) shot(`place-${k}`, paint);
  Object.assign(view, { z: 1.5 }); // the lying map's, bigger on the same pixel grid
  size(114, 126, 2, 10);
  for (const [k, paint] of PLACE.entries()) shot(`place-big-${k}`, paint);
  Object.assign(view, { z: 1 });
}

cover();
title();
bosses();
rooms();
sheet((pixels, w, h) => write(new Uint8Array(pixels.buffer), w, h, "night/sheet"));
