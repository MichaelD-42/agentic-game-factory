import { NIGHTS } from "./nights";
import type Phaser from "phaser";
import { t } from "../lang";
import { felt } from "../night/felt";
import { STYLE } from "../night/sleepy";
import { play } from "../night/sound";
import { THUMB } from "../night/toggles";
import { WEARS, type Wear } from "../night/wear";
import type { Stash } from "./perks";
import { save } from "./stash";

const APART = 5; // px between two signs, and from the view's left edge
const TOP = 4; // px between the view's top edge and them, and between two rows
const TALL = 29; // px a sign is high at least: its picture over its word
const TOGGLES = 60; // px the pause and sound icons keep at the right
const CAPS = ["cap", "scarf", "earmuffs", "antlers"].map((kind) =>
  kind === "cap" ? "badge-cap" : `wear-${kind}-front`,
);

/** One sign, its key and what it does. */
type Sign = {
  key: string;
  does: () => void;
  plate: Phaser.GameObjects.Image;
  icon: Phaser.GameObjects.Image;
  word: Phaser.GameObjects.Text;
};

/** The hut's small felt signs top left, a tap doing what its key does: the credits, the ending once it was seen, what he
 * wears, and the cosy mode, red while it is on, green like the others while not. */
export class Corner {
  readonly signs: Sign[] = []; // read by tests
  private readonly scene: Phaser.Scene;
  private x = APART;
  private row = 0;

  /** `say`: shows a line on the hut's parchment; `away` opens a scene. */
  constructor(
    scene: Phaser.Scene,
    stash: Stash,
    wear: Wear,
    say: (line: string) => void,
    away: (scene: string) => void,
  ) {
    this.scene = scene;
    this.add("C", "heart", t("Credits"), () => away("credits"));
    if (stash.nights >= NIGHTS.length) this.add("E", "star", t("Ending"), () => away("ending"));
    const outfit = this.add("O", CAPS[stash.wear], t("Outfit"), () => {
      stash.wear = (stash.wear + 1) % WEARS.length;
      wear.pick(stash.wear);
      save(stash);
      play("choose");
      this.picture(outfit, CAPS[stash.wear]);
      say(t("He wears: {0}", WEARS[stash.wear]));
    });
    const cosy = this.add("B", "icon-mug", t("Cosy"), () => {
      stash.cosy = !stash.cosy;
      if (stash.cosy) stash.frost = 0;
      save(stash);
      play("choose");
      this.lit(cosy, stash.cosy);
      say(
        t(
          stash.cosy
            ? "Cosy mode: once a night,\nfresh cocoa wakes him."
            : "Cosy mode is off: out of cocoa,\nhe falls asleep.",
        ),
      );
    });
    this.lit(cosy, stash.cosy);
  }

  private lit({ plate, word }: Sign, on: boolean) {
    plate.setTexture(felt(this.scene, plate.width, this.tall, on ? "red" : "green"));
    word.setColor(on ? "#ffffff" : "#fde68a");
  }

  /** `sign`'s picture, twice its size where that fits over the word. */
  private picture({ icon, plate }: Sign, key: string) {
    icon.setTexture(key);
    const room = this.tall - 11; // over the word
    const tall = icon.height > room; // worn over his whole head: what shows is in its upper half
    if (tall && key.startsWith("icon-"))
      icon.setOrigin(0.5, 1).setY(plate.y + room); // a little too tall: it looks out over the sign
    else icon.setOrigin(0.5, tall ? 0 : 0.5).setY(plate.y + (tall ? 7 : room / 2 + 1));
    icon.setScale(icon.height <= 9 ? 2 : 1);
  }

  /** Room for a thumb. */
  private get tall() {
    return Math.max(TALL, Math.ceil(THUMB / this.scene.scale.zoom));
  }

  /** The next sign in the row, or the first of a new row where the view ends. */
  private add(key: string, icon: string, label: string, does: () => void) {
    const { add, scale } = this.scene;
    const word = add.text(0, 0, label, { ...STYLE, color: "#fde68a" }).setOrigin(0.5, 1);
    const wide = 2 * Math.ceil(Math.max(this.tall, word.width + 10) / 2);
    if (this.x + wide > scale.width - TOGGLES) [this.x, this.row] = [APART, this.row + 1];
    const x = this.x + Math.floor(wide / 2);
    const top = TOP + this.row * (this.tall + TOP);
    this.x += wide + APART;
    const plate = add.image(x, top, felt(this.scene, wide, this.tall, "green")).setOrigin(0.5, 0);
    const sign = { key, does, plate, icon: add.image(x, top, icon), word };
    this.picture(sign, icon);
    word.setPosition(x, top + this.tall - 4).setDepth(1);
    sign.icon.setDepth(1);
    plate.setInteractive({ useHandCursor: true }).on("pointerdown", does);
    this.signs.push(sign);
    return sign;
  }

  /** Their keys, once the hut takes input. */
  listen() {
    for (const { key, does } of this.signs) this.scene.input.keyboard?.on(`keydown-${key}`, does);
  }
}
