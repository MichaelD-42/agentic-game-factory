import Phaser from "phaser";
import { t } from "../lang";
import { pickKeys } from "../night/cards";
import { felt } from "../night/felt";
import { ground } from "../night/grounds";
import { Mannequin } from "../night/mannequin";
import { DARK, FADE, STYLE } from "../night/sleepy";
import { play } from "../night/sound";
import { THUMB } from "../night/toggles";
import { WEARS, Wear } from "../night/wear";
import { MAX_VIEW } from "../view";
import { ALL, COOKIES, SLOTS, after, cookieKey, missing } from "./dress";
import { count } from "./nights";
import type { Stash } from "./perks";
import { kept, save } from "./stash";

const GAP = 6; // px between two buttons
const WIDE = 78; // px a button is at most
const TALL = 32; // px at least
const HEAD = 13; // px: the title's middle
const LINE = 22; // px for the line under the buttons
const BIG = 58; // px high the snowman is at most, in the tallest hat
const BROAD = 55; // px across each of the two takes
const ROW = 460; // px: a narrower view shows the buttons two by two
const HOP = 5; // px who gets something new hops
const PLACE = { ...STYLE, align: "center" };

type Choice = {
  label: string;
  plate: Phaser.GameObjects.Image;
  word: Phaser.GameObjects.Text;
  take: () => string;
};

/** Before the hut's mirror: what the Wichtel wears, the cookie he throws, and the child's own snowman. A tap on a button, or
 * Enter, puts on the next thing there is; the last button goes back to the hut. */
export class WardrobeScene extends Phaser.Scene {
  stash!: Stash; // read by tests
  choices!: Choice[]; // the buttons, the way back last, read by tests
  snowman!: Mannequin; // read by tests
  wear!: Wear; // read by tests
  cookie!: Phaser.GameObjects.Image; // read by tests
  line!: Phaser.GameObjects.Text; // read by tests
  private wichtel!: Phaser.GameObjects.Image;
  private title!: Phaser.GameObjects.Text;
  private frame!: Phaser.GameObjects.Rectangle; // round the chosen button
  private chosen = 0;
  private perRow = 1;
  private foot = 0; // px: where both stand
  private aside = 0; // px: where the snowman does
  hops = 0; // px he is off the ground, by a tween

  constructor() {
    super("wardrobe");
  }

  create() {
    this.stash = kept();
    const { add, stash } = this;
    add.tileSprite(0, 0, MAX_VIEW, MAX_VIEW, ground(this)).setOrigin(0);
    this.title = add.text(0, 0, t("Dress up"), { ...PLACE, color: "#fde68a" }).setOrigin(0.5);
    this.wichtel = add.image(0, 0, "wichtel-idle").setOrigin(0.5, 1).setDepth(1);
    this.wear = new Wear(this, stash.wear);
    this.cookie = add.image(0, 0, cookieKey(stash.cookie)).setDepth(2);
    this.snowman = new Mannequin(this, stash.snowman);
    this.choices = [
      this.button("Outfit", () => {
        stash.wear = (stash.wear + 1) % WEARS.length;
        this.wear.pick(stash.wear);
        return t("He wears: {0}", WEARS[stash.wear]);
      }),
      this.button("Cookie", () => {
        stash.cookie = (stash.cookie + 1) % COOKIES.length;
        this.cookie.setTexture(cookieKey(stash.cookie));
        return t("He throws: {0}", COOKIES[stash.cookie]);
      }),
      ...SLOTS.map(({ label }, slot) => this.button(label, () => this.dress(slot))),
      this.button("To the hut", () => ""),
    ];
    this.line = add.text(0, 0, this.hint(), PLACE).setOrigin(0.5);
    this.frame = add.rectangle(0, 0, 1, 1).setStrokeStyle(2, 0xfde68a).setOrigin(0.5);
    this.chosen = 0;
    this.place();
    const place = () => this.place();
    this.scale.on("resize", place);
    this.events.once("shutdown", () => this.scale.off("resize", place));
    this.cameras.main.fadeIn(FADE, ...DARK);
    const pick = (k: number) => this.choose((k + this.choices.length) % this.choices.length);
    pickKeys(
      this,
      (by) => pick(this.chosen + by),
      () => this.take(this.chosen),
      (by) => this.row(by),
      { KeyO: () => this.take(this.choices.length - 1) },
    );
  }

  update(time: number) {
    const { wichtel, snowman, wear, cookie } = this;
    wear.draw(wichtel);
    cookie.setPosition(wichtel.x + 15 * wichtel.scaleX, wichtel.y - 11 * wichtel.scaleY);
    const up = Math.floor(time / 260) % 8 < 4 && Math.floor(time / 260) % 2 === 0; // he waves, and rests as long
    snowman.place(this.aside, this.foot + this.hops, 1, up);
  }

  /** The snowman's next part at `slot` that the child has. */
  private dress(slot: number) {
    const { parts, snowman } = this.stash;
    const next = after(parts, slot, snowman[slot]);
    if (next === snowman[slot]) return this.hint(); // nothing found for it yet
    snowman[slot] = next;
    this.snowman.pick(snowman);
    this.tweens.add({ targets: this, hops: -HOP, duration: 90, yoyo: true, ease: "Quad.easeOut" });
    return t("The snowman: {0}", SLOTS[slot].parts[next]);
  }

  private hint() {
    const { parts } = this.stash;
    return missing(parts).length === 0
      ? t("Your snowman has every part there is!")
      : t("Snowman's parts: {0}/{1}. Look where the snow sparkles!", count(parts), ALL);
  }

  private button(label: string, take: () => string): Choice {
    const plate = this.add.image(0, 0, "heart").setInteractive({ useHandCursor: true });
    const word = this.add.text(0, 0, t(label), { ...PLACE, color: "#fff3c4" }).setOrigin(0.5);
    const k = this.children.list.filter((o) => o.type === "Text").length - 2; // the title is the first text
    plate.on("pointerdown", () => {
      this.choose(k);
      this.take(k);
    });
    return { label, plate, word, take };
  }

  private choose(k: number) {
    if (k !== this.chosen) play("choose");
    this.chosen = k;
    const { plate } = this.choices[k];
    this.frame.setPosition(plate.x, plate.y).setSize(plate.width, plate.height);
  }

  /** Up and down by a row; the way back has the last one to itself. */
  private row(by: number) {
    const back = this.choices.length - 1;
    const next = this.chosen === back && by < 0 ? back - 1 : this.chosen + by * this.perRow;
    this.choose(next < 0 ? back : Math.min(next, back));
  }

  private take(k: number) {
    if (k === this.choices.length - 1) {
      play("door");
      this.scene.start("home", {}); // with no night to count
      return;
    }
    this.line.setText(this.choices[k].take());
    play("take");
    save(this.stash);
  }

  /** The two of them over the buttons, all in one row or, on an upright phone, in three. */
  private place() {
    const { width, height, zoom } = this.scale;
    const tall = Math.max(TALL, Math.ceil(THUMB / zoom));
    const dressing = this.choices.length - 1;
    this.perRow = width < ROW ? 2 : dressing;
    const wide = Math.min(this.perRow === 2 ? 120 : WIDE, Math.floor((width - GAP) / this.perRow) - GAP);
    const rows = Math.ceil(dressing / this.perRow) + 1;
    const top = height - rows * (tall + GAP) - LINE;
    const size = Math.max(1, Math.floor(Math.min((top - 2 * HEAD) / BIG, width / 2 / BROAD)));
    const apart = Math.round((size * BROAD) / 2) + GAP;
    const middle = Math.round(width / 2);
    this.title.setPosition(middle, HEAD);
    this.foot = Math.round(top - GAP - Math.max(0, (top - 2 * HEAD - size * BIG) / 2));
    this.wichtel.setScale(size).setPosition(middle - apart, this.foot);
    this.cookie.setScale(size);
    this.snowman.scale(size);
    this.aside = middle + apart;
    this.choices.forEach(({ plate, word }, k) => {
      const back = k === dressing;
      const row = Math.floor(k / this.perRow);
      const x = back
        ? middle
        : middle + Math.round(((k % this.perRow) - (this.perRow - 1) / 2) * (wide + GAP));
      const y = top + row * (tall + GAP) + tall / 2 + (back ? LINE : 0);
      const w = back ? Math.max(wide, 112) : wide;
      plate
        .setTexture(felt(this, w, tall, back ? "red" : "green"))
        .setPosition(x, y)
        .setInteractive();
      word.setPosition(x, y);
    });
    this.line
      .setPosition(middle, top + (rows - 1) * (tall + GAP) + LINE / 2 - GAP / 2)
      .setWordWrapWidth(width - 8);
    this.choose(this.chosen);
  }
}
