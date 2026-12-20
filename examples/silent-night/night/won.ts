import { t } from "../lang";
import Phaser from "phaser";
import { DEAF, STYLE, endCard } from "./sleepy";
import { fireworks } from "./fireworks";
import { ELVES } from "../home/elves";
import { play } from "./sound";

const COUNTS = 900; // ms the night's crumbs take to count up
const TICK = 60; // ms between two of its sounds
const APART = 44; // px between two dancers
const HOP = 260; // ms up, and down
const HIGH = 14; // px

/** The dancers' textures, arms down and up: his, then each elf's in the order they are freed. */
const UP = [["wichtel-idle", "wichtel-throw"], ...ELVES.map(({ sprite }) => [sprite, `${sprite}-up`])];

/** Over the paused night: the night's boss smiles, the night is won and an elf is freed; fireworks, the free elves dance and
 * the crumbs count up; a new key or a tap opens the hut. */
export class WonScene extends Phaser.Scene {
  dancers: Phaser.GameObjects.Image[] = []; // read by tests
  tally!: Phaser.GameObjects.Text; // the night's crumbs, read by tests

  constructor() {
    super("won");
  }

  /** `freed`: the elf this win frees, if one is left; `boss`: what the end screens call the boss; `tonight`: the crumbs the night kept, for the hut;
   * `free`: how many elves are free by now. */
  create({ freed, boss, tonight, free }: { freed?: string; boss: string; tonight: number; free: number }) {
    fireworks(this);
    const { text } = endCard(
      this,
      0.4, // light enough to see who is free
      [
        ["Silent night!", "#fde68a"],
        [
          freed ? t("Four gifts, and Elf {0} is free!", freed) : t("Four gifts, and the {0} smiles.", boss),
          "#eef4f8",
        ],
        ["A key or a tap: home", "#a9bcd6"],
      ],
      DEAF,
      { tonight },
    );
    this.tally = this.add.text(8, 34, "", { ...STYLE, color: "#fde68a" }).setOrigin(0.5, 0);
    (text.first as Phaser.GameObjects.Text).setFontSize(16).setY(-30);
    text.add([this.add.image(-18, 38, "crumb"), this.tally]);
    for (const line of text.list as Phaser.GameObjects.Text[])
      if (line.type === "Text") line.setStroke("#0b1118", 3); // read over the grumps behind
    this.count(tonight);
    this.dance(free);
  }

  private count(tonight: number) {
    let ticked = 0;
    this.tweens.addCounter({
      from: 0,
      to: tonight,
      duration: COUNTS,
      delay: DEAF / 2,
      onUpdate: (tween) => {
        const now = Math.round(tween.getValue() ?? 0);
        this.tally.setText(`+${now}`);
        if (this.time.now - ticked < TICK || now === 0) return;
        ticked = this.time.now;
        play("crumb", Math.floor((now / tonight) * 12));
      },
    });
  }

  /** The Wichtel and every free elf hop in a row along the foot of the view, one after the other. */
  private dance(free: number) {
    const row = UP.slice(0, free + 1);
    this.dancers = row.map(([key]) => this.add.image(0, 0, key).setOrigin(0.5, 1).setScale(2));
    const layout = () => {
      const { width, height } = this.scale;
      this.dancers.forEach((dancer, k) =>
        dancer.setX(Math.round(width / 2 + (k - (row.length - 1) / 2) * APART)).setData("foot", height - 14),
      );
    };
    layout();
    this.scale.on("resize", layout);
    this.events.once("shutdown", () => this.scale.off("resize", layout));
  }

  override update(time: number) {
    this.dancers.forEach((dancer, k) => {
      const beat = time / HOP + k * 0.5;
      dancer
        .setY(
          (dancer.getData("foot") as number) - Math.round(Math.abs(Math.sin(beat * (Math.PI / 2))) * HIGH),
        )
        .setFlipX(Math.floor(beat / 4) % 2 === 1)
        .setTexture(UP[k][Math.floor(beat) % 2]);
    });
  }
}
