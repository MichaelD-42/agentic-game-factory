import { hint, isGerman, switchLanguage, t } from "../lang";
import { reachOut } from "../night/toggles";
import Phaser from "phaser";
import { UPRIGHT } from "../view";
import { bake } from "../night/art";
import { loadPainted } from "../night/atlas";
import { pickKeys } from "../night/cards";
import { haul } from "../night/frost";
import { music } from "../night/music";
import type { NightScene } from "../night/scene";
import { DEAF, STYLE, endCard } from "../night/sleepy";
import { play, sound } from "../night/sound";
import { RADIUS } from "../night/stick";
import { NIGHTS } from "./nights";
import { BIG, type Entry, W, lay } from "./entries";
import { GAMES, forget, game, keep, parse, play as open, save, saved } from "./stash";
import { Title, loadTitle } from "./title";
import { confirmed, summary } from "./games";
import { loadRooms } from "./rooms";
import { loadBosses } from "../night/entrance";

const TOP = 40; // px below the title's centre: the first entry's top edge over a night

/** Opens the game, and opens over any screen on Escape: continue, or choose one of the three games; one begun is only ever continued. */
export class MenuScene extends Phaser.Scene {
  labels!: string[]; // the entries shown, read by tests
  frames!: Phaser.GameObjects.Rectangle[]; // read by tests
  private entries!: Entry[];
  private shown!: Phaser.GameObjects.GameObject[]; // what the entries on screen are made of
  private chosen!: number;
  private deeper = false; // the entries are the games, or a new game's Cosy, Merry and Frost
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
    const paused = this.over.length > 0;
    const label = paused ? t("Continue") : t("Continue: Game {0}", game() + 1);
    const goOn: Entry[] = paused || saved() ? [[label, () => this.goOn()]] : [];
    const home: Entry[] = this.running()
      ? [[t("Home to the hut"), () => this.scene.start("home", { tonight: this.leave() })]]
      : [];
    const none = !paused && GAMES.every((n) => !saved(n));
    const other: Entry = none ? [t("New game"), () => this.pick(0)] : [t("Choose game"), () => this.games()];
    this.show(saved() ? summary(game()) : "", [...goOn, ...home, other]);
  }

  /** The three games: one begun goes on, an empty one starts. */
  private games() {
    const entries = GAMES.map((n): Entry => {
      const here = n === game() && this.over.length > 0; // the one paused under the menu, begun even with nothing saved yet
      const begun = here || saved(n);
      const take = () => (here ? this.goOn() : begun ? this.turn(n) : this.pick(n));
      const says = () => (begun ? summary(n) : t("A new game"));
      return [t("Game {0}", n + 1), take, says, begun ? () => this.erase(n) : undefined];
    });
    this.show("", entries, game(), true);
    this.deeper = true;
  }

  /** Goes on with game `n` in its hut. */
  private turn(n: number) {
    this.leave();
    open(n);
    this.scene.start("home", {});
  }

  /** A grown-up's reset, after a long hold: only the typed word empties game `n`. */
  private erase(n: number) {
    if (!confirmed(n)) return;
    const paused = n === game() && this.over.length > 0;
    if (paused) for (const key of [...this.over, "night"]) this.scene.stop(key); // or its night saved into the empty game
    forget(n);
    if (paused) this.scene.restart({ over: [] });
    else this.games();
  }

  /** The night under the menu, or under its cards or sack, until it is won or he sleeps. */
  private running() {
    const scene = this.scene.get<NightScene>("night");
    const on = scene.scene.isActive() || scene.scene.isPaused(); // it pauses only after the menu opens
    return on && !scene.night.asleep && !scene.night.won ? scene : undefined;
  }

  /** Stops the screens under the menu; a running night keeps its crumbs as if he had fallen asleep. Returns those. */
  private leave() {
    const night = this.running();
    const crumbs = night ? haul(night.night.crumbs, night.frost >= 0) : 0;
    const tonight = night && keep(crumbs, -1) ? crumbs : 0;
    for (const key of [...this.over, "night"]) this.scene.stop(key); // the cards' night is paused, not running
    return tonight;
  }

  /** The new game `n`'s mode, Merry chosen first; the hut's cosy switch and the map's snowflakes change it later. */
  private pick(n: number) {
    const all = (1 << NIGHTS.length) - 1;
    this.show(
      "",
      [
        [t("Cosy"), () => this.fresh(n, true, 0), () => t("Snug and warm, cocoa wakes him once")],
        [t("Merry"), () => this.fresh(n, false, 0), () => t("A true Christmas night, as the elves tell it")],
        [t("Frost"), () => this.fresh(n, false, all), () => t("Bitter frost, for brave Wichtels only")],
      ],
      1,
    );
    this.deeper = true;
  }

  private goOn() {
    if (this.over.length === 0) {
      this.scene.start("home", {}); // not the data of the hut's last start, or it counts that night again
      return;
    }
    for (const key of this.over) this.scene.resume(key);
    this.scene.stop();
  }

  private fresh(n: number, cosy: boolean, frost: number) {
    this.leave();
    open(n);
    save({ ...parse(null), cosy, frost });
    this.scene.start("intro");
  }

  /** Escape: back from the games and the modes, else on with the paused game; the start menu has nothing to go back to. */
  back() {
    if (!this.input.enabled) return;
    if (this.deeper) this.main();
    else if (this.over.length > 0) this.take(0);
  }

  /** The line under the title and the entries, the first one chosen; `games`: as the three games' cards. */
  private show(line: string, entries: Entry[], chosen = 0, games = false) {
    for (const old of this.shown) old.destroy();
    this.deeper = false;
    this.entries = entries;
    this.labels = entries.map(([label]) => label);
    const paused = this.over.length > 0;
    const { frames, names, all, first } = lay(this, this.taps(entries), games, paused ? TOP : undefined); // on the start screen they stand on its lower edge
    this.line.setText(line || (paused ? "" : t("Arrows + Enter, or tap")));
    if (paused) this.place();
    else this.line.setY(first - 5);
    this.frames = frames;
    this.names = names;
    this.shown = all;
    this.text.add(all);
    this.choose(chosen);
  }

  /** A tap takes its entry as Enter does. */
  private taps(entries: Entry[]) {
    return entries.map(([label, , says, erase], i): Entry => [label, () => this.take(i), says, erase]);
  }

  private choose(i: number) {
    this.chosen = i;
    const says = this.entries[i][2];
    if (says) this.line.setText(says());
    if (says && this.over.length > 0) this.place(); // the paused card's plate grows with it
    this.frames.forEach((frame, j) => frame.setStrokeStyle(j === i ? 2 : 0, 0xfde68a));
  }

  private take(i: number) {
    play("take");
    this.entries[i][1]();
  }
}
