import { isGerman, switchLanguage, t } from "../lang";
import Phaser from "phaser";
import { bake } from "../night/art";
import { pickKeys } from "../night/cards";
import { NOD } from "../night/figure";
import { music } from "../night/music";
import { DEAF, STYLE, endCard } from "../night/sleepy";
import { play, sound } from "../night/sound";
import { RADIUS } from "../night/stick";
import { THUMB } from "../night/toggles";
import { MAX_VIEW } from "../view";
import { ELVES } from "./elves";
import { YARD } from "./scene";
import { forget, kept, saved } from "./stash";

const W = 136; // px: an entry, 17 characters
const H = 20; // at least; on a phone an entry is as tall as a thumb needs
const GAP = 6;
const TOP = 40; // px below the title's centre: the first entry's top edge over a night
const UNDER_YARD = 110; // and on the start menu

type Entry = [label: string, take: () => void];

/** Opens the game, and opens over any screen on Escape: continue, or a new game that asks before it erases anything. */
export class MenuScene extends Phaser.Scene {
  labels!: string[]; // the entries shown, read by tests
  frames!: Phaser.GameObjects.Rectangle[]; // read by tests
  private entries!: Entry[];
  private shown!: Phaser.GameObjects.GameObject[]; // what the entries on screen are made of
  private chosen!: number;
  private over!: string[]; // the screens paused under it, none at the start
  private text!: Phaser.GameObjects.Container;
  language!: Phaser.GameObjects.Text; // the switch, read by tests
  private names!: Phaser.GameObjects.Text[]; // the entries' texts

  constructor() {
    super("menu");
  }

  create({ over = [] }: { over?: string[] }) {
    this.over = over;
    const paused = over.length > 0;
    this.frames = [];
    this.shown = [];
    if (paused) this.scene.bringToTop();
    else {
      bake(this, RADIUS); // the game opens here, before any night baked the art
      this.add.tileSprite(0, 0, MAX_VIEW, MAX_VIEW, "snow").setOrigin(0);
    }
    music(paused ? sound.mood : "calm", 0, false, paused ? sound.night : 0);
    const lines: [string, string][] = [
      [paused ? "Paused" : "Silent Night", "#fde68a"],
      ["", "#eef4f8"],
      ["Arrows + Enter, or tap", "#a9bcd6"],
    ];
    this.text = endCard(this, paused ? (over[0] === "night" ? 0.8 : 0.97) : 0.5, lines, 0).text;
    if (!paused) this.yard();
    this.main();
    this.language = this.add
      .text(0, 0, "", { ...STYLE, color: "#eef4f8", backgroundColor: "#232f45", padding: { x: 10, y: 14 } }) // room for a thumb
      .setInteractive({ useHandCursor: true })
      .on("pointerdown", () => this.translate());
    this.tongue();
    this.input.enabled = false;
    this.time.delayedCall(DEAF / 2, () => {
      this.input.enabled = true;
      pickKeys(
        this,
        (by) => this.choose((this.chosen + by + this.entries.length) % this.entries.length),
        () => this.take(this.chosen),
        undefined,
        { KeyL: () => this.translate() },
      );
    });
  }

  /** The hut's yard, the Wichtel nodding in it. */
  private yard() {
    const yard = YARD.map(([key, x, y]) => this.add.image(x, y, key).setOrigin(0.5, 1));
    this.text.add(yard);
    const wichtel = yard[YARD.length - 1];
    let up = false;
    this.time.addEvent({
      delay: NOD * 1000,
      loop: true,
      callback: () => {
        up = !up;
        wichtel.setTexture(up ? "wichtel-bob" : "wichtel-idle");
      },
    });
  }

  /** The other language's own name, top left, so a player finds it whatever this one is. */
  private tongue() {
    this.language.setText(isGerman() ? "L: English" : "L: Deutsch");
  }

  /** The other language, here and on the screens paused under the menu. */
  private translate() {
    play("choose");
    switchLanguage([...this.over.map((key) => this.scene.get(key)), this]);
    this.tongue();
    this.labels = this.labels.map((_, i) => this.names[i].text);
  }

  private main() {
    const { crumbs, nights } = kept();
    const elves = Math.min(nights, ELVES.length);
    const summary =
      elves === 0
        ? t("{0} crumbs kept", crumbs)
        : t(`{0} crumbs kept, {1} ${elves > 1 ? "elves" : "elf"} free`, crumbs, elves);
    const goOn: Entry = [t("Continue"), () => this.goOn()];
    const fresh: Entry = [t("New game"), () => (this.over.length > 0 || saved() ? this.ask() : this.fresh())];
    this.show(saved() ? summary : "", this.over.length > 0 || saved() ? [goOn, fresh] : [fresh]);
  }

  private ask() {
    const question = t(saved() ? "Erase crumbs, perks and elves?" : "Start over?");
    this.show(question, [
      [t("No"), () => this.main()],
      [t("Yes, start over"), () => this.fresh()],
    ]);
  }

  private goOn() {
    if (this.over.length === 0) {
      this.scene.start("home", {}); // not the data of the hut's last start, or it counts that night again
      return;
    }
    for (const key of this.over) this.scene.resume(key);
    this.scene.stop();
  }

  private fresh() {
    forget();
    for (const key of [...this.over, "night"]) this.scene.stop(key); // the cards' night is paused, not running
    this.scene.start("intro");
  }

  /** Escape: the first entry is the safe one, Continue or No; the start menu has nothing to go back to. */
  back() {
    if (this.input.enabled && (this.over.length > 0 || this.labels[0] === t("No"))) this.take(0);
  }

  /** The line under the title and the entries, the first one chosen. */
  private show(line: string, entries: Entry[]) {
    (this.text.list[1] as Phaser.GameObjects.Text).setText(line);
    for (const old of this.shown) old.destroy();
    this.entries = entries;
    this.labels = entries.map(([label]) => label);
    const h = Math.max(H, Math.ceil(THUMB / this.scale.zoom));
    const top = (i: number) => (this.over.length > 0 ? TOP : UNDER_YARD) + i * (h + GAP);
    this.frames = entries.map((_, i) => this.add.rectangle(0, top(i), W, h, 0x232f45).setOrigin(0.5, 0));
    this.names = entries.map(([label], i) =>
      this.add.text(0, top(i) + h / 2, label, { ...STYLE, color: "#eef4f8" }).setOrigin(0.5),
    );
    // no hover: a resting mouse must not move what Enter takes
    this.frames.forEach((frame, i) =>
      frame.setInteractive({ useHandCursor: true }).on("pointerdown", () => this.take(i)),
    );
    this.shown = [...this.frames, ...this.names];
    this.text.add(this.shown);
    this.choose(0);
  }

  private choose(i: number) {
    this.chosen = i;
    this.frames.forEach((frame, j) => frame.setStrokeStyle(1, j === i ? 0xfde68a : 0x6d84a8));
  }

  private take(i: number) {
    play("take");
    this.entries[i][1]();
  }
}
