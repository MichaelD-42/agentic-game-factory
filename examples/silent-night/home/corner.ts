import { wonAt } from "./elves";
import type Phaser from "phaser";
import { t } from "../lang";
import { felt } from "../night/felt";
import { STYLE } from "../night/sleepy";
import { play } from "../night/sound";
import { THUMB } from "../night/toggles";
import { MusicBox } from "./musicbox";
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

/** The hut's small felt signs top left, a tap doing what its key does: the credits, the ending once it was seen, the
 * wardrobe, the music box once a night is won, and the cosy mode; the last two red while on, green like the others while not. */
export class Corner {
  readonly signs: Sign[] = []; // read by tests
  private readonly scene: Phaser.Scene;
  private x = APART;
  private row = 0;

  /** `say`: shows a line on the hut's parchment; `away` opens a scene. */
  constructor(scene: Phaser.Scene, stash: Stash, say: (line: string) => void, away: (scene: string) => void) {
    this.scene = scene;
    this.add("C", "heart", t("Credits"), () => away("credits"));
    if (wonAt("castle", stash.won)) this.add("E", "star", t("Ending"), () => away("ending"));
    this.add("O", CAPS[stash.wear], t("Outfit"), () => away("wardrobe"));
    if (stash.won > 0) this.musicBox(stash.won, say);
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

  /** One carol more to hear for each night won. */
  private musicBox(won: number, say: (line: string) => void) {
    const box = new MusicBox(won);
    const sign = this.add("K", "music-box", t("Music"), () => {
      const name = box.turn();
      play("choose");
      this.lit(sign, name !== undefined);
      say(name ? t("The music box plays:\n{0}", name) : t("The music box is closed."));
    });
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
