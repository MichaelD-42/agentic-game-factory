import { t } from "../lang";
import Phaser from "phaser";
import { felt } from "../night/felt";
import { INK, paper, print } from "../night/paper";
import { STYLE } from "../night/sleepy";
import { THUMB } from "../night/toggles";

const WIDE = 440; // px: the longest line on two rows beside the button; on a narrower view, all of it but a margin
const BUY = 88; // px: the Buy button, "Too dear" with room to spare
const GAP = 6;
const EDGE = 7; // px between the parchment's end and the line on it
const TALL = 20; // px: a button's plate

/** A button: red felt in a gold edge with its label; the tap target round it is as tall as a thumb needs. */
export function button(scene: Phaser.Scene, width: number, label: string, press: () => void) {
  const plate = scene.add.image(0, 0, felt(scene, width, TALL, "red"));
  const reach = Math.max(TALL, Math.ceil(THUMB / scene.scale.zoom));
  const zone = scene.add
    .zone(0, 0, width, reach)
    .setInteractive({ useHandCursor: true })
    .on("pointerdown", press);
  const text = scene.add.text(0, 0, label, { ...STYLE, color: "#fff3c4" }).setOrigin(0.5);
  return { plate, text, box: scene.add.container(0, 0, [plate, text, zone]) };
}

/** Under the cards: what the chosen one does, and the button that buys it. */
export class Tell {
  readonly line: Phaser.GameObjects.Text; // read by tests
  readonly buy: ReturnType<typeof button>; // read by tests

  private readonly sheet: Phaser.GameObjects.Image; // the parchment under the line
  private wide = WIDE; // px: the parchment

  constructor(scene: Phaser.Scene, yard: Phaser.GameObjects.Container, press: () => void) {
    this.line = scene.add.text(0, 0, "", { ...STYLE, color: INK, align: "left", lineSpacing: 2 });
    this.buy = button(scene, BUY, "", press);
    this.sheet = paper(scene, WIDE, TALL, "parchment");
    yard.add([this.sheet, this.line, this.buy.box]);
  }

  /** Its top edge at `top`, in a view `width` px wide; an upright phone, `upright`, has room for the line at twice the
   * size under the button. */
  place(top: number, width: number, upright = false) {
    const wide = Math.min(WIDE, width - 16);
    const zoom = upright ? 2 : 1;
    this.wide = upright ? wide : wide - BUY - GAP;
    this.line
      .setScale(zoom)
      .setPosition(-Math.round(wide / 2) + EDGE, top + 3 + (upright ? TALL + GAP : 0))
      .setWordWrapWidth(Math.floor((this.wide - 2 * EDGE) / zoom));
    this.buy.box.setPosition(Math.round(wide / 2 - BUY / 2), top + TALL / 2);
    this.lay();
  }

  /** Says `text` on a parchment as tall as it needs. */
  say(text: string) {
    this.line.setText(text);
    this.lay();
  }

  private lay() {
    const { line, sheet, wide } = this;
    print(sheet, wide, line.displayHeight + 5, "parchment").setPosition(line.x - EDGE + wide / 2, line.y - 3);
  }

  /** `price`: the next tier's, undefined once there is none. */
  show(tells: string, price?: number, crumbs = 0) {
    this.say(tells);
    const can = price !== undefined && price <= crumbs;
    this.buy.text
      .setText(price === undefined ? t("Yours") : can ? t("Buy: {0}", price) : t("{0} short", price - crumbs))
      .setColor(can ? "#fff3c4" : "#d5e1ee");
    this.buy.plate.setTexture(felt(this.buy.plate.scene, BUY, TALL, can ? "red" : "grey"));
    this.buy.box.setVisible(true);
  }

  /** The door is chosen: nothing to buy. */
  door() {
    this.say(t("Choose a card to read what it does,\nor start the night."));
    this.buy.box.setVisible(false);
  }
}
