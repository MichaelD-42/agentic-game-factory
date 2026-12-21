import type Phaser from "phaser";
import { UPRIGHT } from "../view";

const W = 104; // px: a card, 12 characters with a margin; four fit the 480 px view
export const H = 168; // an effect on four lines and its pair on three fit under its name
const ROW = 100; // px a card is tall on an upright phone: a name on two lines, an effect and a pair on two each
const WIDEST = 360; // px such a card is wide at most
const ICON = 52; // px of it the icon has
export const GAP = 8;

/** What a card is made of: its icon, name, tier, effect, and its hint or pair. */
export type Parts = {
  rays: Phaser.GameObjects.Image;
  frame: Phaser.GameObjects.Rectangle;
  icon: Phaser.GameObjects.Image;
  name: Phaser.GameObjects.Text;
  tier: Phaser.GameObjects.Text;
  effect: Phaser.GameObjects.Text;
  pair: Phaser.GameObjects.Text;
};

/** A card's size in a view: full-width rows, one above the other, on an upright phone. */
export function form(width: number, height: number) {
  const rows = height > width * UPRIGHT;
  return rows ? { rows, w: Math.min(WIDEST, width - 2 * GAP), h: ROW } : { rows, w: W, h: H };
}

/** Lays card's parts out in it, once their words are set: on a row, the icon left and a twice as big name with its lines right. */
export function lay(
  { rays, frame, icon, name, tier, effect, pair }: Parts,
  { rows, w, h }: ReturnType<typeof form>,
) {
  frame.setSize(w, h).setOrigin(0.5, 0);
  if (frame.input) (frame.input.hitArea as Phaser.Geom.Rectangle).setSize(w, h);
  rays.setY(h / 2);
  const lines = [name, tier, effect, pair];
  if (!rows) {
    for (const line of lines) line.setAlign("center").setWordWrapWidth(w - 2, true); // 12 characters of 8 px fit on a line; the plain wrap leaves a space at its end, off centre
    name.setFontSize(8).setOrigin(0.5, 1).setPosition(0, 60); // a two-line name grows up, clear of its tier
    icon.setPosition(0, name.height > 10 ? 20 : 26);
    tier.setOrigin(0.5, 0).setPosition(0, 64);
    effect.setOrigin(0.5, 0).setPosition(0, 80);
    pair.setOrigin(0.5, 1).setPosition(0, h - 4);
    return;
  }
  const left = Math.round(-w / 2) + ICON;
  icon.setPosition(left - ICON / 2, h / 2);
  name.setFontSize(16);
  let y = 7;
  for (const line of lines) {
    line
      .setAlign("left")
      .setWordWrapWidth(w - ICON - 4, true)
      .setOrigin(0, 0)
      .setPosition(left, y);
    if (line.text) y += line.height + 4;
  }
}
