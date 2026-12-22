import { hint, isGerman, switchLanguage, t } from "../lang";
import { reachOut } from "../night/toggles";
import Phaser from "phaser";
import { UPRIGHT } from "../view";
import { bake } from "../night/art";
import { board } from "../night/board";
import { loadPainted } from "../night/atlas";
import { pickKeys } from "../night/cards";
import { haul } from "../night/frost";
import { music } from "../night/music";
import type { NightScene } from "../night/scene";
import { DEAF, STYLE, endCard } from "../night/sleepy";
import { play, sound } from "../night/sound";
import { RADIUS } from "../night/stick";
import { THUMB } from "../night/toggles";
import { freed } from "./elves";
import { NIGHTS } from "./nights";
import { forget, keep, kept, parse, save, saved } from "./stash";
import { Title, loadTitle } from "./title";
import { loadRooms } from "./rooms";
import { loadBosses } from "../night/entrance";

const W = 136; // px: an entry, 17 characters
const BIG = 272; // px: on an upright phone, 16 characters at twice the size
const H = 20; // at least; on a phone an entry is as tall as a thumb needs
const GAP = 6;
const TOP = 40; // px below the title's centre: the first entry's top edge over a night

type Entry = [label: string, take: () => void, says?: string]; // says: the line over the entries while it is chosen, in English

/** Opens the game, and opens over any screen on Escape: continue, or a new game that asks before it erases anything. */
export class MenuScene extends Phaser.Scene {
  labels!: string[]; // the entries shown, read by tests
  frames!: Phaser.GameObjects.Rectangle[]; // read by tests
  private entries!: Entry[];
  private shown!: Phaser.GameObjects.GameObject[]; // what the entries on screen are made of
  private chosen!: number;
  private modes = false; // the entries are the new game's Cosy, Merry and Frost
  private over!: string[]; // the screens paused under it, none at the start
  private text!: Phaser.GameObjects.Container;
  line!: Phaser.GameObjects.Text; // under the title, or over the entries on the start screen
  private place = () => {}; // the start screen fitted to the window, or the paused card's lines to their words
  plate!: Phaser.GameObjects.Rectangle; // behind the paused card's lines, read by tests
  title!: Title; // the start screen's picture, read by tests
  language!: Phaser.GameObjects.Text; // the switch, read by tests
  names!: Phaser.GameObjects.Text[]; // the entries' texts, read by tests

  constructor() {
    super("menu");
  }

  preload() {
    loadTitle(this);
    loadBosses(this);
    loadRooms(this);
    loadPainted(this);
  }

  create({ over = [] }: { over?: string[] }) {
    this.over = over;
    const paused = over.length > 0;
    this.frames = [];
    this.shown = [];
    if (paused) this.scene.bringToTop();
    else bake(this, RADIUS); // the game opens here, before any night baked the art
    music(paused ? sound.mood : "home", 0, false, paused ? sound.night : 0);
    if (paused) this.pausedCard();
    else this.start();
    this.main();
    this.language = this.add.text(0, 0, "", {
      ...STYLE,
      color: "#eef4f8",
      backgroundColor: "#3f2818",
      padding: { x: 10, y: 14 },
    });
    if (!paused) this.language.setBackgroundColor("rgba(0,0,0,0)").setStroke("#0b1118", 4);
    this.tongue();
    this.language.on("pointerdown", () => this.translate());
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

  private pausedCard() {
    const lines: [string, string][] = [
      ["Paused", "#fde68a"],
      ["", "#eef4f8"],
      ["Arrows + Enter, or tap", "#a9bcd6"],
    ];
    this.text = endCard(this, this.over[0] === "night" ? 0.8 : 0.97, lines, 0).text;
    const heads = this.text.list.slice() as Phaser.GameObjects.Text[];
    this.line = heads[1];
    this.plate = this.add.rectangle(0, 0, 1, 1, 0x0b1118, 0.9).setOrigin(0.5, 0); // the night's own words lie under it
    this.text.addAt(this.plate, 0);
    this.place = () => this.stack(heads);
  }

  /** The paused card's lines, on an upright phone twice the size and as high as they need, and the plate behind them. */
  private stack(heads: Phaser.GameObjects.Text[]) {
    const { width, height } = this.scale;
    const upright = height > width * UPRIGHT;
    if (upright) {
      let y = TOP - 8;
      for (const line of [heads[2], heads[1], heads[0]]) {
        line
          .setFontSize(16)
          .setAlign("center")
          .setLineSpacing(4)
          .setWordWrapWidth(width - 24);
        if (line.text) y -= line.height;
        line.setY(y);
        if (line.text) y -= 8;
      }
    }
    const top = heads[0].y - 6;
    const wide = Math.max(upright ? BIG : W, ...heads.map((line) => line.width)) + 48; // or the night's hint sticks out beside it
    this.plate.setPosition(0, top).setSize(Math.min(wide, width), TOP - 2 - top);
  }

  /** The start screen: the cover come alive, the entries on the free snow beside the Wichtel. */
  private start() {
    const title = (this.title = new Title(this));
    this.line = this.add.text(0, 0, "", {
      ...STYLE,
      color: "#eef4f8",
      align: "center",
      wordWrap: { callback: (text: string) => text.replace(", ", ",\n") },
    });
    this.line.setOrigin(0.5, 1).setLineSpacing(3).setPadding(6, 5).setBackgroundColor("#0b1118"); // a plate: it lies over the art
    this.text = this.add.container(0, 0, [this.line]);
    this.place = () => {
      const { width, height } = this.scale;
      title.layout(width, height);
      this.text.setPosition(title.x, title.bottom);
      this.language.setPosition(width - this.language.width, 0);
    };
    this.scale.on("resize", this.place);
    this.events.once("shutdown", () => this.scale.off("resize", this.place));
  }

  /** The other language's own name, top left, so a player finds it whatever this one is. */
  private tongue() {
    this.language.setText(hint(isGerman() ? "L: English" : "L: Deutsch"));
    reachOut(this.language); // a thumb's height
    this.place();
  }

  /** The other language, here and on the screens paused under the menu. */
  private translate() {
    play("choose");
    switchLanguage([...this.over.map((key) => this.scene.get(key)), this]);
    this.tongue();
    this.labels = this.labels.map((_, i) => this.names[i].text);
  }

  private main() {
    const { crumbs, won } = kept();
    const elves = freed(won);
    const summary =
      elves === 0
        ? t("{0} crumbs kept", crumbs)
        : t(`{0} crumbs kept, {1} ${elves > 1 ? "elves" : "elf"} free`, crumbs, elves);
    const goOn: Entry = [t("Continue"), () => this.goOn()];
    const fresh: Entry = [t("New game"), () => (this.over.length > 0 || saved() ? this.ask() : this.pick())];
    const home: Entry[] = this.running() ? [[t("Home to the hut"), () => this.home()]] : [];
    this.show(saved() ? summary : "", this.over.length > 0 || saved() ? [goOn, ...home, fresh] : [fresh]);
  }

  /** The night under the menu, or under its cards or sack, until it is won or he sleeps. */
  private running() {
    const scene = this.scene.get<NightScene>("night");
    const on = scene.scene.isActive() || scene.scene.isPaused(); // it pauses only after the menu opens
    return on && !scene.night.asleep && !scene.night.won ? scene : undefined;
  }

  /** Leaves the night, which keeps its crumbs as if he had fallen asleep. */
  private home() {
    const { night, frost } = this.running()!;
    const crumbs = haul(night.crumbs, frost >= 0);
    const tonight = keep(crumbs, -1) ? crumbs : 0;
    for (const key of [...this.over, "night"]) this.scene.stop(key);
    this.scene.start("home", { tonight });
  }

  private ask() {
    const question = t(saved() ? "Erase crumbs, perks and elves?" : "Start over?");
    this.show(question, [
      [t("No"), () => this.main()],
      [t("Yes, start over"), () => this.pick()],
    ]);
  }

  /** A new game's mode, Merry chosen first; the hut's cosy switch and the map's snowflakes change it later. */
  private pick() {
    const all = (1 << NIGHTS.length) - 1;
    this.show(
      "",
      [
        [t("Cosy"), () => this.fresh(true, 0), "Snug and warm, cocoa wakes him once"],
        [t("Merry"), () => this.fresh(false, 0), "A true Christmas night, as the elves tell it"],
        [t("Frost"), () => this.fresh(false, all), "Bitter frost, for brave Wichtels only"],
      ],
      1,
    );
    this.modes = true;
  }

  private goOn() {
    if (this.over.length === 0) {
      this.scene.start("home", {}); // not the data of the hut's last start, or it counts that night again
      return;
    }
    for (const key of this.over) this.scene.resume(key);
    this.scene.stop();
  }

  private fresh(cosy: boolean, frost: number) {
    forget();
    save({ ...parse(null), cosy, frost });
    for (const key of [...this.over, "night"]) this.scene.stop(key); // the cards' night is paused, not running
    this.scene.start("intro");
  }

  /** Escape: back from the modes, else the first entry is the safe one, Continue or No; the start menu has nothing to go back to. */
  back() {
    if (!this.input.enabled) return;
    if (this.modes) this.main();
    else if (this.over.length > 0 || this.labels[0] === t("No")) this.take(0);
  }

  /** The line under the title and the entries, the first one chosen. */
  private show(line: string, entries: Entry[], chosen = 0) {
    for (const old of this.shown) old.destroy();
    this.modes = false;
    this.entries = entries;
    this.labels = entries.map(([label]) => label);
    const upright = this.scale.height > this.scale.width * UPRIGHT;
    const w = upright ? BIG : W;
    const h = Math.max(H, Math.ceil(THUMB / this.scale.zoom));
    const paused = this.over.length > 0;
    const first = paused ? TOP : GAP - entries.length * (h + GAP); // on the start screen they stand on its lower edge
    const top = (i: number) => first + i * (h + GAP);
    this.line.setText(line || (paused ? "" : t("Arrows + Enter, or tap")));
    if (paused) this.place();
    else this.line.setY(first - 5);
    this.frames = entries.map((_, i) => this.add.rectangle(0, top(i), w, h).setOrigin(0.5, 0));
    const boards = entries.map((_, i) => board(this, w, h).setY(top(i)));
    this.names = entries.map(([label], i) =>
      this.add
        .text(0, top(i) + h / 2, label, { ...STYLE, color: "#eef4f8" })
        .setFontSize(upright ? 16 : 8)
        .setOrigin(0.5),
    );
    // no hover: a resting mouse must not move what Enter takes
    this.frames.forEach((frame, i) =>
      frame.setInteractive({ useHandCursor: true }).on("pointerdown", () => this.take(i)),
    );
    this.shown = [...boards, ...this.frames, ...this.names];
    this.text.add(this.shown);
    this.choose(chosen);
  }

  private choose(i: number) {
    this.chosen = i;
    const says = this.entries[i][2];
    if (says) this.line.setText(t(says)); // English, so it follows a language switch
    this.frames.forEach((frame, j) => frame.setStrokeStyle(j === i ? 2 : 0, 0xfde68a));
  }

  private take(i: number) {
    play("take");
    this.entries[i][1]();
  }
}
