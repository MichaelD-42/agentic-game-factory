import type Phaser from "phaser";
import { drawn } from "./variants";

/** What he can wear beside his cap, by name as the hut shows it; the first is nothing. */
export const WEARS = ["just the cap", "scarf", "earmuffs", "antlers"];

const blank = (rows: number) => Array.from({ length: rows }, () => "");
// On his frames' own grid, 16 by 20, but the antlers, which reach 2 px past it on each side.
const SCARF_SIDE = [
  ...blank(12),
  "....fwfwfwfw",
  "...ffwfwfwfwf",
  ".ff.........",
  "ffw",
  "f.f",
  "",
  "",
  "................",
];
const SCARF_FRONT = [
  ...blank(12),
  "....fwfwfwfw",
  "...ffwfwfwfwf",
  ".........fff",
  ".........wfw",
  ".........f.f",
  "",
  "",
  "",
];
const MUFFS_SIDE = [...blank(9), "...zz", "..zPzz", "..zzzz", "...zz", "", "", "", "", "", "", ""];
const MUFFS_BOTH = [
  ...blank(9),
  "..z..........z",
  ".zP..........Pz",
  ".zz..........zz",
  "..z..........z",
  "",
  "",
  "",
  "",
  "",
  "",
  "",
];
const ANTLERS = [
  "",
  "W.W..............W.W",
  "WWW..............WWW",
  ".WW.W..........W.WW.",
  "..WWW..........WWW..",
  "...WW..........WW...",
  "....WW........WW....",
  ".....W........W.....",
  ...blank(12),
];
const pad = (rows: string[], width = 16) => rows.map((row) => row.padEnd(width, "."));
const GRIDS: Record<string, [side: string[], front: string[], back: string[]]> = {
  scarf: [pad(SCARF_SIDE), pad(SCARF_FRONT), pad(SCARF_SIDE)],
  earmuffs: [pad(MUFFS_SIDE), pad(MUFFS_BOTH), pad(MUFFS_BOTH)],
  antlers: [pad(ANTLERS, 20), pad(ANTLERS, 20), pad(ANTLERS, 20)],
};
const VIEWS = ["side", "front", "back"];

export const wears = (): [string, string[]][] =>
  Object.entries(GRIDS).flatMap(([name, views]) =>
    views.map((rows, k): [string, string[]] => [`wear-${name}-${VIEWS[k]}`, drawn(rows)]),
  );

/** What he wears, over his picture in every scene that shows him awake: it goes where he goes. */
export class Wear {
  readonly image: Phaser.GameObjects.Image; // read by tests
  private keys: string[] = [];

  constructor(scene: Phaser.Scene, kind: number) {
    this.image = scene.add.image(0, 0, "wear-scarf-side");
    this.pick(kind);
  }

  pick(kind: number) {
    this.keys = kind > 0 ? VIEWS.map((view) => `wear-${WEARS[kind]}-${view}`) : [];
    this.image.setVisible(false);
  }

  /** After `sprite`, his picture, is placed. */
  draw(sprite: Phaser.GameObjects.Image) {
    if (this.keys.length === 0) return;
    const { key } = sprite.texture;
    const view = key.startsWith("wichtel-front") ? 1 : key.startsWith("wichtel-back") ? 2 : 0;
    const low = key.endsWith("-carry") ? 0 : 1; // the outline's row under his feet; bent, his head is a px lower
    this.image
      .setTexture(this.keys[view])
      .setVisible(sprite.visible)
      .setDisplayOrigin(this.image.width / 2, this.image.height - low)
      .setPosition(sprite.x, sprite.y)
      .setFlipX(sprite.flipX)
      .setScale(sprite.scaleX, sprite.scaleY)
      .setAlpha(sprite.alpha)
      .setDepth(sprite.depth + 0.2);
  }
}
