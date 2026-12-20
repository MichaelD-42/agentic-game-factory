import Phaser from "phaser";
import { STYLE } from "../night/sleepy";

const INNER = 62; // px from the title's centre: the yard-side edge of her lines, on the side of the yard she stands
const MIDDLE = 71; // and their middle, under the hint and above the cards
const WRAP = 120; // px: 15 characters, fewer where the view is narrower than an upright phone's 390 px
const PAD = 4; // px between the bubble's edge and her lines
const MOUTH = [-9, -10]; // px from her feet: the tail's tip, at her face

/** An elf's lines in a dark bubble beside the yard, on the side she stands at `home`, its tail at her face; `head` is its first line. */
export function bubble(scene: Phaser.Scene, head: string, lines: string[], home: [number, number]) {
  const side = Math.sign(home[0]) || -1; // -1 left of the yard, 1 right
  const says = scene.add
    .text(side * INNER, MIDDLE, [head, ...lines], {
      ...STYLE,
      color: "#eef4f8",
      lineSpacing: 0, // set solid, as the 8x8 font is drawn: eight lines fit between the hint and the cards
      wordWrap: { width: Math.min(WRAP, scene.scale.width / 2 - INNER - 2 * PAD) },
    })
    .setOrigin(side < 0 ? 1 : 0, 0.5);
  const inner = side * (INNER - PAD);
  const [w, h] = [Math.round(says.width) + 2 * PAD, Math.round(says.height) + 2 * PAD];
  // whole px from the top left: at origin (1, 0) and a fractional size its stroke drew a diagonal across it
  const plate = scene.add
    .rectangle(side < 0 ? inner - w : inner, Math.round(MIDDLE - h / 2), w, h, 0x232f45)
    .setOrigin(0)
    .setStrokeStyle(1, 0x6d84a8);
  const [tipX, tipY] = [home[0] - side * MOUTH[0], home[1] + MOUTH[1]];
  const base = inner + side; // just inside the plate, so the tail covers the border where it leaves
  const tail = scene.add
    .graphics()
    .fillStyle(0x232f45)
    .fillTriangle(base, tipY - 5, base, tipY + 3, tipX, tipY)
    .lineStyle(1, 0x6d84a8)
    .lineBetween(inner, tipY - 5, tipX, tipY)
    .lineBetween(inner, tipY + 3, tipX, tipY);
  return { bubble: scene.add.container(0, 0, [plate, tail, says]), says };
}
