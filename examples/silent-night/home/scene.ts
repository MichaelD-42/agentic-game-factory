import Phaser from "phaser";
import { bake } from "../night/art";
import { DEAF, endCard } from "../night/sleepy";
import { RADIUS } from "../night/stick";
import { MAX_VIEW } from "../view";
import { kept } from "./stash";

// [texture, x, y] from the title's centre down to each sprite's base, drawn in this order, at 1x on the art grid
const YARD: [string, number, number][] = [
  ["fir-snowy", -46, 96],
  ["fir-mid-dusted", 44, 92],
  ["hut-lit", 0, 100],
  ["wichtel-idle", 16, 101],
];

/** Between nights: the Wichtel's hut shows the crumbs kept; a key or a tap starts the next night. */
export class HomeScene extends Phaser.Scene {
  crumbs = 0; // read by tests

  constructor() {
    super("home");
  }

  create() {
    bake(this, RADIUS); // the game can open here, before any night baked the art
    this.add.tileSprite(0, 0, MAX_VIEW, MAX_VIEW, "snow").setOrigin(0);
    this.crumbs = kept();
    const { text } = endCard(
      this,
      0.5,
      [
        ["Home in the hut", "#fde68a"],
        [`${this.crumbs} crumbs kept`, "#eef4f8"],
        ["A key or a tap: the door", "#a9bcd6"],
      ],
      DEAF,
      "night",
    );
    for (const [key, x, y] of YARD) text.add(this.add.image(x, y, key).setOrigin(0.5, 1));
  }
}
