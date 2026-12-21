import type Phaser from "phaser";
import { t } from "../lang";
import { STYLE } from "../night/sleepy";
import { play } from "../night/sound";
import { THUMB, reachOut } from "../night/toggles";
import { WEARS, type Wear } from "../night/wear";
import type { Stash } from "./perks";
import { save } from "./stash";

const ENDING = 5; // nights won before the hut replays the ending
const APART = 4; // px between two links in a row
type Link = [key: string, label: Phaser.GameObjects.Text, does: () => void];

/** The hut's links top left, a tap doing what its key does: the credits, the ending once it was seen, what he wears, and the cosy mode. */
export class Corner {
  private readonly links: Link[] = [];
  private readonly scene: Phaser.Scene;

  /** `help`: the hut's help line; `away` opens a scene. */
  constructor(
    scene: Phaser.Scene,
    stash: Stash,
    wear: Wear,
    help: Phaser.GameObjects.Text,
    away: (scene: string) => void,
  ) {
    this.scene = scene;
    const credits = this.add("C", 0, t("C: credits"), () => away("credits"));
    if (stash.nights >= ENDING)
      this.add("E", 0, t("E: ending"), () => away("ending")).setX(credits.x + credits.width + APART);
    this.choice(
      "O",
      1,
      () => t("O: outfit: {0}", WEARS[stash.wear]),
      () => {
        stash.wear = (stash.wear + 1) % WEARS.length;
        wear.pick(stash.wear);
        save(stash);
      },
    );
    this.choice(
      "B",
      2,
      () => t("B: cosy mode: {0}", stash.cosy ? "on" : "off"),
      () => {
        stash.cosy = !stash.cosy;
        if (stash.cosy) stash.frost = 0;
        save(stash);
        help.setText(
          t(
            stash.cosy
              ? "Cosy mode: he gets sleepy,\nbut never falls asleep."
              : "Cosy mode is off: out of cocoa,\nhe falls asleep.",
          ),
        );
      },
    );
  }

  /** A link that says what is chosen; each press takes the next. */
  private choice(key: string, row: number, named: () => string, next: () => void) {
    const link = this.add(key, row, named(), () => {
      next();
      play("choose");
      reachOut(link.setText(named()), this.tall);
    });
  }

  /** Room for a thumb. */
  private get tall() {
    return Math.max(24, Math.ceil(THUMB / this.scene.scale.zoom));
  }

  private add(key: string, row: number, label: string, does: () => void) {
    const plate = { backgroundColor: "#0b1118", padding: { x: 5, y: 5 } }; // or the string of lights crosses its letters
    const link = this.scene.add.text(4, 0, label, { ...STYLE, color: "#a9bcd6", ...plate });
    link.setY(Math.round((row + 0.5) * this.tall - link.height / 2));
    reachOut(link, this.tall).on("pointerdown", does);
    this.links.push([key, link, does]);
    return link;
  }

  /** Their keys, once the hut takes input. */
  listen() {
    for (const [key, , does] of this.links) this.scene.input.keyboard?.on(`keydown-${key}`, does);
  }
}
