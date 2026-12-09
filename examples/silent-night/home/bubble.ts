import Phaser from "phaser";
import { STYLE } from "../night/sleepy";

const RIGHT = -62; // px from the title's centre: the right edge of her lines, left of the yard
const MIDDLE = 71; // and their middle, under the hint and above the cards
const WRAP = 120; // px: 15 characters, so the bubble keeps 9 px inside an upright phone's 390 px view
const PAD = 4; // px between the bubble's edge and her lines
const MOUTH = [-9, -10]; // px from her feet: the tail's tip, at her face

/** An elf's lines in a dark bubble left of the yard, its tail at the face of her standing at `home`; `head` is its first line. */
export function bubble(scene: Phaser.Scene, head: string, lines: string[], home: [number, number]) {
  const says = scene.add
    .text(RIGHT, MIDDLE, [head, ...lines], {
      ...STYLE,
      color: "#eef4f8",
      lineSpacing: 2, // seven lines fit between the hint and the cards
      wordWrap: { width: WRAP },
    })
    .setOrigin(1, 0.5);
  const right = RIGHT + PAD;
  const [w, h] = [Math.round(says.width) + 2 * PAD, Math.round(says.height) + 2 * PAD];
  // whole px from the top left: at origin (1, 0) and a fractional size its stroke drew a diagonal across it
  const plate = scene.add
    .rectangle(right - w, Math.round(MIDDLE - h / 2), w, h, 0x232f45)
    .setOrigin(0)
    .setStrokeStyle(1, 0x6d84a8);
  const [tipX, tipY] = [home[0] + MOUTH[0], home[1] + MOUTH[1]];
  // drawn once; its base just inside the plate, so it covers the border where it leaves
  const tail = scene.add
    .graphics()
    .fillStyle(0x232f45)
    .fillTriangle(right - 1, tipY - 5, right - 1, tipY + 3, tipX, tipY)
    .lineStyle(1, 0x6d84a8)
    .lineBetween(right, tipY - 5, tipX, tipY)
    .lineBetween(right, tipY + 3, tipX, tipY);
  return { bubble: scene.add.container(0, 0, [plate, tail, says]), says };
}
