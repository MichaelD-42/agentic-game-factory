import { t } from "../lang";
import Phaser from "phaser";
import { STYLE } from "../night/sleepy";
import { THUMB } from "../night/toggles";

const WIDE = 392; // px: five cards side by side; on a narrower view, all of it but a margin
const BUY = 88; // px: the Buy button, "Too dear" with room to spare
const GAP = 6;
const TALL = 18; // px: a button's plate

/** A button: a lit plate with its label; the tap target round it is as tall as a thumb needs. */
export function button(scene: Phaser.Scene, width: number, label: string, press: () => void) {
  const plate = scene.add.rectangle(0, 0, width, TALL, 0x7a2f2a).setStrokeStyle(1, 0xfde68a);
  const reach = Math.max(TALL, Math.ceil(THUMB / scene.scale.zoom));
  const zone = scene.add
    .zone(0, 0, width, reach)
    .setInteractive({ useHandCursor: true })
    .on("pointerdown", press);
  const text = scene.add.text(0, 0, label, { ...STYLE, color: "#fde68a" }).setOrigin(0.5);
  return { plate, text, box: scene.add.container(0, 0, [plate, text, zone]) };
}

/** Under the cards: what the chosen one does, and the button that buys it. */
export class Tell {
  readonly line: Phaser.GameObjects.Text; // read by tests
  readonly buy: ReturnType<typeof button>; // read by tests

  constructor(scene: Phaser.Scene, yard: Phaser.GameObjects.Container, press: () => void) {
    this.line = scene.add.text(0, 0, "", { ...STYLE, color: "#eef4f8", align: "left", lineSpacing: 2 });
    this.buy = button(scene, BUY, "", press);
    yard.add([this.line, this.buy.box]);
  }

  /** Its top edge at `top`, in a view `width` px wide; an upright phone, `upright`, has room for the line at twice the
   * size under the button. */
  place(top: number, width: number, upright = false) {
    const wide = Math.min(WIDE, width - 16);
    const zoom = upright ? 2 : 1;
    this.line
      .setScale(zoom)
      .setPosition(-Math.round(wide / 2), top + 1 + (upright ? TALL + GAP : 0))
      .setWordWrapWidth(Math.floor((upright ? wide : wide - BUY - GAP) / zoom));
    this.buy.box.setPosition(Math.round(wide / 2 - BUY / 2), top + TALL / 2);
  }

  /** `price`: the next tier's, undefined once there is none. */
  show(tells: string, price?: number, crumbs = 0) {
    this.line.setText(tells);
    const can = price !== undefined && price <= crumbs;
    this.buy.text
      .setText(price === undefined ? t("Yours") : can ? t("Buy: {0}", price) : t("{0} short", price - crumbs))
      .setColor(can ? "#fde68a" : "#a9bcd6");
    this.buy.plate.setFillStyle(can ? 0x7a2f2a : 0x232f45).setStrokeStyle(1, can ? 0xfde68a : 0x6d84a8);
    this.buy.box.setVisible(true);
  }

  /** The door is chosen: nothing to buy. */
  door() {
    this.line.setText(t("Choose a card to read what it does,\nor start the night."));
    this.buy.box.setVisible(false);
  }
}
