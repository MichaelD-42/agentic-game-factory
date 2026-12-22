import type Phaser from "phaser";
import { INK, paper } from "../night/paper";
import { STYLE } from "../night/sleepy";

const LEFT = 67; // px from the title's centre: the bubble's left edge, clear of the crumbs kept; less where the view ends sooner
const BOTTOM = 59; // px below it: its lower edge, over the elves' caps
const WRAP = 160; // px: 20 characters, fewer where the view is narrower
const PAD = 5; // px between its edge and the lines, and
const TIGHT = 3; // on the smallest phones, whose longest word fills the room
const TAIL = 6; // px its tail hangs down

/** An elf's lines in a speech bubble over the elves, its tail pointing down at her who stands at `x`; `head` is its first line. */
export function bubble(scene: Phaser.Scene, head: string, lines: string[], x: number) {
  const end = Math.floor(scene.scale.width / 2) - 1;
  const room = end - LEFT - 2 * PAD - 1;
  const says = scene.add.text(0, 0, [head, ...lines], {
    ...STYLE,
    color: INK,
    lineSpacing: 0, // set solid, as the 8x8 font is drawn
    wordWrap: { width: Math.min(WRAP, room) },
  });
  const pad = says.width > room ? TIGHT : PAD;
  const [w, h] = [Math.round(says.width) + 2 * pad, Math.round(says.height) + 2 * PAD];
  const left = Math.min(LEFT, end - w);
  const top = BOTTOM - h;
  says.setPosition(left + pad, top + PAD);
  const plate = paper(scene, w, h, "speech").setPosition(left + w / 2, top);
  const tip = Math.min(Math.max(x, left + 12), left + w - 12);
  const tail = scene.add.graphics();
  for (let row = -2; row < TAIL; row++) {
    const wide = TAIL - Math.max(0, row);
    tail.fillStyle(0x10141c).fillRect(tip - wide - 1, BOTTOM + row, wide + 2, 1);
    tail.fillStyle(0xf6f9fc).fillRect(tip - wide, BOTTOM + row, wide, 1);
  }
  return { bubble: scene.add.container(0, 0, [plate, tail, says]), says };
}
