import Phaser from "phaser";
import type { Stash } from "../home/perks";
import { hang } from "../home/stash";
import { t } from "../lang";
import type { Juice } from "./juice";
import { News } from "./news";
import type { Night } from "./night";
import { PLACES } from "./places";
import { play } from "./sound";

const GLINT = 0.7; // s between two sparks over it: they give it away
const BOB = 2; // px it bobs

/** Draws the night's hidden ornament, sparkling now and then, and tells him once he has it; the hut keeps it from then on, also
 * when he falls asleep later. */
export class Hunt {
  readonly image: Phaser.GameObjects.Image; // read by tests
  readonly news: Phaser.GameObjects.Text; // read by tests
  private readonly said: News;
  private readonly juice: Juice;
  private told = false;
  private glint = 0;

  constructor(scene: Phaser.Scene, juice: Juice, { treasure, place }: Night, { hung }: Stash) {
    treasure.sought = !(hung & (1 << PLACES.indexOf(place)));
    this.juice = juice;
    this.image = scene.add.image(0, 0, "treasure-0").setOrigin(0.5, 1).setVisible(false);
    this.said = new News(scene);
    this.news = this.said.text;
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
    this.said.tell(t("An ornament for your tree! {0}/{1}", count, PLACES.length), x, y);
  }
}

const KEYS = PLACES.map((_, k) => `treasure-${k}`);
