import type Phaser from "phaser";
import { INK, paper } from "../night/paper";
import { STYLE } from "../night/sleepy";

const LEFT = 61; // px from the title's centre: the bubble's left edge, clear of the Start button
const BOTTOM = 59; // px below it: its lower edge, over the elves' caps
const WRAP = 160; // px: 20 characters, fewer where the view is narrower
const PAD = 5; // px between its edge and the lines
const TAIL = 6; // px its tail hangs down

/** An elf's lines in a speech bubble over the elves, its tail pointing down at her who stands at `x`; `head` is its first line. */
export function bubble(scene: Phaser.Scene, head: string, lines: string[], x: number) {
  const room = scene.scale.width / 2 - LEFT - 2 * PAD - 2;
  const says = scene.add.text(LEFT + PAD, 0, [head, ...lines], {
    ...STYLE,
    color: INK,
    lineSpacing: 0, // set solid, as the 8x8 font is drawn
    wordWrap: { width: Math.min(WRAP, room) },
  });
  const [w, h] = [Math.round(says.width) + 2 * PAD, Math.round(says.height) + 2 * PAD];
  const top = BOTTOM - h;
  says.setY(top + PAD);
  const plate = paper(scene, w, h, "speech").setPosition(LEFT + w / 2, top);
  const tip = Math.min(Math.max(x, LEFT + 12), LEFT + w - 12);
  const tail = scene.add.graphics();
  for (let row = -2; row < TAIL; row++) {
    const wide = TAIL - Math.max(0, row);
    tail.fillStyle(0x10141c).fillRect(tip - wide - 1, BOTTOM + row, wide + 2, 1);
    tail.fillStyle(0xf6f9fc).fillRect(tip - wide, BOTTOM + row, wide, 1);
  }
  return { bubble: scene.add.container(0, 0, [plate, tail, says]), says };
}
