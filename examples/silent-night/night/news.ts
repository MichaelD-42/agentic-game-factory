import type Phaser from "phaser";
import { STYLE } from "./sleepy";

const OVER = 34; // px above his feet the news shows
const RISE = 12; // px it climbs
const STAY = 2600; // ms it stays

/** A line over the spot where he found something for the hut, climbing and fading. */
export class News {
  readonly text: Phaser.GameObjects.Text;

  constructor(scene: Phaser.Scene) {
    this.text = scene.add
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

  /** `up`: px higher, clear of what he found. */
  tell(line: string, x: number, y: number, up = 0) {
    const { text } = this;
    text
      .setText(line)
      .setWordWrapWidth(130, true)
      .setPosition(Math.round(x), Math.round(y) - OVER - up)
      .setVisible(true);
    text.scene.tweens.add({
      targets: text,
      y: text.y - RISE,
      alpha: { from: 1, to: 0, ease: "Expo.easeIn" },
      duration: STAY,
    });
  }
}
