import Phaser from "phaser";
import { hang } from "../home/stash";
import { t } from "../lang";
import type { Juice } from "./juice";
import type { Night } from "./night";
import { PLACES } from "./places";
import { STYLE } from "./sleepy";
import { play } from "./sound";

const GLINT = 0.7; // s between two sparks over it: they give it away
const BOB = 2; // px it bobs
const OVER = 34; // px above his feet the news shows
const RISE = 12; // px it climbs
const STAY = 2600; // ms it stays

/** Draws the night's hidden ornament, sparkling now and then, and tells him once he has it; the hut keeps it from then on, also
 * when he falls asleep later. */
export class Hunt {
  readonly image: Phaser.GameObjects.Image; // read by tests
  readonly news: Phaser.GameObjects.Text; // read by tests
  private readonly juice: Juice;
  private told = false;
  private glint = 0;

  constructor(scene: Phaser.Scene, juice: Juice) {
    this.juice = juice;
    this.image = scene.add.image(0, 0, "treasure-0").setOrigin(0.5, 1).setVisible(false);
    this.news = scene.add
      .text(0, 0, "", {
        ...STYLE,
        align: "center",
        color: "#fde68a",
        backgroundColor: "#0b1118",
        padding: { x: 3, y: 3 },
      })
      .setOrigin(0.5, 1)
      .setDepth(1e5 - 1)
      .setVisible(false);
  }

  draw({ treasure: o, place, won, asleep }: Night, top: number, time: number) {
    const k = PLACES.indexOf(place);
    this.image
      .setVisible(o.lies)
      .setTexture(KEYS[k])
      .setPosition(Math.round(o.x), Math.round(o.y - ((Math.sin(time * 3) + 1) * BOB) / 2))
      .setDepth(o.y - top);
    const glint = Math.floor(time / GLINT);
    if (o.lies && glint !== this.glint && !won && !asleep) this.juice.glint(o.x, o.y - 6);
    this.glint = glint;
    if (o.found && !this.told) this.tell(k, o.x, o.y);
  }

  private tell(k: number, x: number, y: number) {
    this.told = true;
    const count = hang(k);
    play("ornament");
    this.juice.burst(x, y - 6, 40);
    this.news
      .setText(t("An ornament for your tree! {0}/{1}", count, PLACES.length))
      .setWordWrapWidth(130, true)
      .setPosition(Math.round(x), Math.round(y) - OVER)
      .setVisible(true);
    this.news.scene.tweens.add({
      targets: this.news,
      y: this.news.y - RISE,
      alpha: { from: 1, to: 0, ease: "Expo.easeIn" },
      duration: STAY,
    });
  }
}

const KEYS = PLACES.map((_, k) => `treasure-${k}`);
