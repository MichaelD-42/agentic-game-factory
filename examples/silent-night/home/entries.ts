import type Phaser from "phaser";
import { board } from "../night/board";
import { STYLE } from "../night/sleepy";
import { THUMB } from "../night/toggles";
import { UPRIGHT } from "../view";
import { GAP, cards, face, press } from "./games";
import { kept } from "./stash";

export const W = 136; // px: an entry, 17 characters
export const BIG = 272; // px: on an upright phone, 16 characters at twice the size
const H = 20; // at least; on a phone an entry is as tall as a thumb needs

/** An entry of the menu. `says`: the line over the entries while it is chosen; `erase`: what a long hold on a game does, none on an
 * empty one. */
export type Entry = [label: string, take: () => void, says?: () => string, erase?: () => void];

/** One under the other; on a phone each as tall as a thumb needs. */
function column(upright: boolean, count: number, zoom: number) {
  const h = Math.max(H, Math.ceil(THUMB / zoom));
  const at = (i: number): [number, number] => [0, i * (h + GAP)];
  return { w: upright ? BIG : W, h, at, tall: count * (h + GAP) };
}

/** Draws the entries, as boards or as the three games' cards, from `top` down, or without it standing on y 0. */
export function lay(scene: Phaser.Scene, entries: Entry[], games: boolean, top?: number) {
  const { width, height, zoom } = scene.scale;
  const upright = height > width * UPRIGHT;
  const { w, h, at, tall } = games ? cards(upright, entries.length) : column(upright, entries.length, zoom);
  const first = top ?? GAP - tall;
  const spots = entries.map((_, i): [number, number] => [at(i)[0], first + at(i)[1]]);
  const boards = spots.map((spot) => board(scene, w, h).setPosition(...spot));
  // no hover: a resting mouse must not move what Enter takes
  const frames = spots.map((spot) =>
    scene.add
      .rectangle(...spot, w, h)
      .setOrigin(0.5, 0)
      .setInteractive({ useHandCursor: true }),
  );
  const name = (label: string, [x, y]: [number, number]) =>
    scene.add
      .text(x, y + h / 2, label, { ...STYLE, color: "#eef4f8" })
      .setFontSize(upright ? 16 : 8)
      .setOrigin(0.5);
  const faces = entries.map(([label, take, , erase], i) => {
    if (!games) {
      frames[i].on("pointerdown", take);
      return { name: name(label, spots[i]), rest: [] };
    }
    press(frames[i], boards[i], take, erase);
    return face(scene, spots[i], i, erase && kept(i));
  });
  const names = faces.map((one) => one.name);
  const all = [...boards, ...frames, ...names, ...faces.flatMap(({ rest }) => rest)];
  return { frames, names, all, first };
}
