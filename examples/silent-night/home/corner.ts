import type Phaser from "phaser";
import { t } from "../lang";
import { STYLE } from "../night/sleepy";
import { play } from "../night/sound";
import { THUMB, reachOut } from "../night/toggles";
import { WEARS, type Wear } from "../night/wear";
import type { Stash } from "./perks";
import { save } from "./stash";

const ENDING = 5; // nights won before the hut replays the ending
type Link = [key: string, label: Phaser.GameObjects.Text, does: () => void];

/** The hut's links top left, a tap doing what its key does: the credits, the ending once it was seen, and what he wears. */
export class Corner {
  private readonly links: Link[] = [];
  private readonly outfit: Phaser.GameObjects.Text;
  private readonly scene: Phaser.Scene;

  constructor(scene: Phaser.Scene, stash: Stash, wear: Wear, away: (scene: string) => void) {
    this.scene = scene;
    this.add("C", t("C: credits"), () => away("credits"));
    if (stash.nights >= ENDING) this.add("E", t("E: ending"), () => away("ending"));
    const named = () => t("O: outfit: {0}", WEARS[stash.wear]);
    this.outfit = this.add("O", named(), () => {
      stash.wear = (stash.wear + 1) % WEARS.length;
      wear.pick(stash.wear);
      save(stash);
      play("choose");
      reachOut(this.outfit.setText(named()), this.tall);
    });
  }

  /** Room for a thumb. */
  private get tall() {
    return Math.max(24, Math.ceil(THUMB / this.scene.scale.zoom));
  }

  private add(key: string, label: string, does: () => void) {
    const plate = { backgroundColor: "#0b1118", padding: { x: 5, y: 5 } }; // or the string of lights crosses its letters
    const link = this.scene.add.text(4, 0, label, { ...STYLE, color: "#a9bcd6", ...plate });
    link.setY(Math.round((this.links.length + 0.5) * this.tall - link.height / 2));
    reachOut(link, this.tall).on("pointerdown", does);
    this.links.push([key, link, does]);
    return link;
  }

  /** Their keys, once the hut takes input. */
  listen() {
    for (const [key, , does] of this.links) this.scene.input.keyboard?.on(`keydown-${key}`, does);
  }
}
