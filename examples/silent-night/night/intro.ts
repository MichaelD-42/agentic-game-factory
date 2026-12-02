import Phaser from "phaser";
import { bake } from "./art";
import { endCard } from "./sleepy";
import { RADIUS } from "./stick";
import { MAX_VIEW } from "../view";

const DEAF = 300; // ms the story ignores input, so a tap that opened the page can't skip it unread
const GAP = 14; // px between the story's last line and the hint

/** Before a new player's first night: who traps Santa's joy, and what the Wichtel does about it; a key or a tap walks out. */
export class IntroScene extends Phaser.Scene {
  constructor() {
    super("intro");
  }

  create() {
    bake(this, RADIUS); // the game opens here, before any night baked the art
    this.add.tileSprite(0, 0, MAX_VIEW, MAX_VIEW, "snow").setOrigin(0);
    const { text } = endCard(
      this,
      0.7,
      [
        ["Silent Night", "#fde68a"],
        [
          "You are the Wichtel, the house gnome.\nThe Humbug King has trapped\nSanta's joy in a snow globe.\n\nCalm his grumpy Humbugs,\ntake the sleighs' gifts down the\nchimneys and set the elves free.",
          "#eef4f8",
        ],
        ["A key or a tap: out into the night", "#6d84a8"],
      ],
      DEAF,
      "night",
    );
    const [, story, hint] = text.list as Phaser.GameObjects.Text[];
    story.setAlign("center").setLineSpacing(4);
    hint.setY(story.y + story.height + GAP);
    text.add(this.add.image(0, hint.y + 34, "wichtel-idle").setOrigin(0.5, 1)); // under the hint
  }
}
