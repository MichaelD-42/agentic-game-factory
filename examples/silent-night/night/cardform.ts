import type Phaser from "phaser";
import { UPRIGHT } from "../view";
import { print, type Sheet } from "./paper";

const W = 112; // px: a card, 12 characters and MARGIN; four fit the 480 px view
const MARGIN = 8; // px each side of its words, clear of the parchment's rolled ends
export const H = 168; // an effect on four lines and its pair on three fit under its name
const ROW = 100; // px a card is tall on a phone: a name on two lines, an effect and a pair on two each
const WIDEST = 360; // px such a card is wide at most
const ICON = 52; // px of it the icon has
const SMALL = 1.5; // CSS px an art px has at least before the letters are easy to read: a phone's has fewer
export const GAP = 8;

/** What a card is made of: its icon, name, tier, effect, and its hint or pair. */
export type Parts = {
  rays: Phaser.GameObjects.Image;
  paper: Phaser.GameObjects.Image;
  frame: Phaser.GameObjects.Rectangle;
  icon: Phaser.GameObjects.Image;
  name: Phaser.GameObjects.Text;
  tier: Phaser.GameObjects.Text;
  effect: Phaser.GameObjects.Text;
  pair: Phaser.GameObjects.Text;
};

/** A card's size in a view of `zoom` CSS px to an art px: rows on a phone, one above the other upright, else two side by side; `across`: how many
 * rows lie side by side, 0 for cards. */
export function form(width: number, height: number, zoom: number) {
  const across = height > width * UPRIGHT ? 1 : zoom < SMALL ? 2 : 0;
  if (across === 0) return { across, w: W, h: H };
  return { across, w: Math.min(WIDEST, Math.floor((width - GAP) / across) - GAP), h: ROW };
}

/** Lays card's parts out in it, once their words are set: on a row, the icon left and a twice as big name with its lines right. */
export function lay(
  { rays, paper, frame, icon, name, tier, effect, pair }: Parts,
  { across, w, h }: ReturnType<typeof form>,
  sheet: Sheet,
) {
  print(paper, w, h, sheet);
  frame.setSize(w, h).setOrigin(0.5, 0);
  if (frame.input) (frame.input.hitArea as Phaser.Geom.Rectangle).setSize(w, h);
  rays.setY(h / 2);
  const lines = [name, tier, effect, pair];
  if (across === 0) {
    for (const line of lines) line.setAlign("center").setWordWrapWidth(w - 2 * MARGIN, true); // 12 characters of 8 px fit on a line; the plain wrap leaves a space at its end, off centre
    name.setFontSize(8).setOrigin(0.5, 1).setPosition(0, 68); // a two-line name grows up, clear of its tier
    icon.setPosition(0, name.height > 10 ? 25 : 30);
    tier.setOrigin(0.5, 0).setPosition(0, 72);
    effect.setOrigin(0.5, 0).setPosition(0, 88);
    pair.setOrigin(0.5, 1).setPosition(0, h - MARGIN);
    return;
  }
  const left = Math.round(-w / 2) + ICON;
  icon.setPosition(left - ICON / 2, h / 2);
  name.setFontSize(16);
  let y = 7;
  for (const line of lines) {
    line
      .setAlign("left")
      .setWordWrapWidth(w - ICON - MARGIN, true)
      .setOrigin(0, 0)
      .setPosition(left, y);
    if (line.text) y += line.height + 4;
  }
}
