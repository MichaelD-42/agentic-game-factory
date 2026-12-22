import type Phaser from "phaser";
import { ALL, SLOTS, missing, partOf } from "../home/dress";
import type { Stash } from "../home/perks";
import { find } from "../home/stash";
import { t } from "../lang";
import type { Juice } from "./juice";
import { News } from "./news";
import type { Night } from "./night";
import { play } from "./sound";

const NIGHTLY = 0.5; // of the nights hide one
const GLINT = 0.45; // s between two sparks: they are all there is to see of it
const SPREAD = 7; // px round it they rise
const MIDDLE = [40, 25, 16, 20]; // px over the snowman's foot each slot's picture has its middle
const UP = 26; // px it pops out of the snow
const POP = 420; // ms
const SHOWN = 2200; // ms it hangs there

/** A part of the child's snowman under the snow on about every other night, until all are found: only its sparkle gives it away.
 * Walked onto, it pops out and the hut keeps it. */
export class PartFind {
  readonly image: Phaser.GameObjects.Image; // the part once found, read by tests
  readonly news: News; // read by tests
  readonly part: number; // which it is, -1 for none tonight
  private readonly juice: Juice;
  private told = false;
  private glint = 0;

  constructor(scene: Phaser.Scene, juice: Juice, n: Night, { parts }: Stash, lot = Math.random()) {
    this.juice = juice;
    const left = missing(parts);
    this.part = left.length > 0 && lot < NIGHTLY ? left[Math.floor((lot / NIGHTLY) * left.length)] : -1;
    n.part.sought = this.part >= 0;
    this.image = scene.add
      .image(0, 0, "mine-hat-0")
      .setOrigin(0.5, 1)
      .setDepth(1e5 - 2)
      .setVisible(false);
    this.news = new News(scene);
  }

  draw({ part: o, won, asleep }: Night, time: number) {
    const glint = Math.floor(time / GLINT);
    if (o.lies && glint !== this.glint && !won && !asleep)
      this.juice.glint(o.x + Math.sin(glint * 2.4) * SPREAD, o.y - 2 - (glint % 3));
    this.glint = glint;
    if (o.found && !this.told) this.tell(o.x, o.y);
  }

  private tell(x: number, y: number) {
    this.told = true;
    const { slot, k } = partOf(this.part);
    const { slot: kind, parts } = SLOTS[slot];
    const count = find(this.part);
    play("ornament");
    this.juice.burst(x, y - 6, 40);
    const foot = Math.round(y) + MIDDLE[slot];
    this.image.setTexture(`mine-${kind}-${k}`).setPosition(Math.round(x), foot).setVisible(true);
    this.image.scene.tweens.chain({
      targets: this.image,
      tweens: [
        { y: foot - UP, duration: POP, ease: "Back.easeOut" },
        { alpha: 0, delay: SHOWN, duration: 300 },
      ],
    });
    this.news.tell(t("For your snowman: {0}! {1}/{2}", parts[k], count, ALL), x, y, 14);
  }
}
