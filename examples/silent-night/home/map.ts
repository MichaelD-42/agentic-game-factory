import { t } from "../lang";
import Phaser from "phaser";
import { pickKeys } from "../night/cards";
import { NOD } from "../night/figure";
import { minutes } from "../night/hud";
import { DARK, FADE, STYLE, endCard } from "../night/sleepy";
import { play } from "../night/sound";
import { PAUSER } from "../night/pause";
import { Wear } from "../night/wear";
import { THUMB, Toggle } from "../night/toggles";
import { Road } from "./road";
import { Scroll } from "./scroll";
import { route, type Route } from "./route";
import { NIGHTS, first, open } from "./nights";
import { kept, toggleFrost } from "./stash";

const SIGN = 24; // px: the sign's texture, square
const BOARD = 8; // px below its top: the board's middle row, where its number or padlock sits
const BESIDE = 31; // px right of a sign's middle he stands, clear of its frame
const WALK = 220; // ms he walks to a newly chosen sign
const STRIDE = 140; // ms per walk frame, as in the night
const ASIDE = 27; // px left of a sign its snowflake is
const FROSTY: [string, string] = ["F or tap the snowflake for Frost", "#cfdded"]; // the Frost line, off
const FROSTED: [string, string] = ["Frost: tougher grumps, crumbs x1.5", "#fde68a"]; // and on

const INK = "#0b1118"; // round the lines, so they read over the painted sky and snow

/** After the hut's door: the road to Santa, a sign per night; left and right choose an open night, Enter, Space or a tap starts it; F or a tap on its snowflake turns Frost on or off. */
export class MapScene extends Phaser.Scene {
  chosen!: number; // the night Enter starts, 0 for night 1, read by tests
  open!: boolean[]; // each night's sign, open or locked, read by tests
  frost!: boolean[]; // each night played on Frost, read by tests
  starred!: boolean[]; // each night won on Frost, its frost star, read by tests
  flakes!: (Phaser.GameObjects.Zone | undefined)[]; // each open sign's Frost toggle's tap target, read by tests
  private icons!: (Phaser.GameObjects.Image | undefined)[];
  times!: Phaser.GameObjects.Text[]; // each won night's fastest win, read by tests
  frosty!: Phaser.GameObjects.Text; // the Frost line, read by tests
  private bought!: boolean;
  private gone!: boolean; // the map starts one night: a key and a tap can share a frame
  frames!: Phaser.GameObjects.Rectangle[]; // read by tests
  pauser!: Toggle; // read by tests
  road!: Road; // read by tests
  private name!: Phaser.GameObjects.Text;
  private wichtel!: Phaser.GameObjects.Image;
  private wear!: Wear;
  private walking = false;
  way!: Route; // read by tests
  private scroll!: Scroll;

  constructor() {
    super("map");
  }

  /** `bought`: handed on to the night, which shows the perks owned after a buy. */
  create({ bought = false }: { bought?: boolean }) {
    const { won, frost, frosted } = kept();
    this.bought = bought;
    this.gone = false;
    this.fit();
    this.open = NIGHTS.map((_, k) => open(k, won));
    this.frost = NIGHTS.map((_, k) => (frost & (1 << k)) !== 0);
    this.starred = NIGHTS.map((_, k) => (frosted & (1 << k)) !== 0);
    this.chosen = first(won);
    const { text } = endCard(
      this,
      0.5,
      [
        ["The road to Santa", "#fde68a"],
        ["", "#eef4f8"],
        ["Arrows + Enter, or tap a sign", "#cfdded"],
      ],
      0,
    );
    this.name = text.list[1] as Phaser.GameObjects.Text;
    text.list.forEach((line, k) => (line as Phaser.GameObjects.Text).setY(this.way.lines[k]));
    this.paint(text);
    this.frosty = this.add
      .text(0, this.way.lines[3], "", { ...STYLE, stroke: INK, strokeThickness: 3 })
      .setOrigin(0.5, 0); // under the snowflakes, clear of the signs
    text.add(this.frosty);
    const { track } = this.road;
    this.frames = NIGHTS.map((_, k) => this.sign(track, k, (won & (1 << k)) !== 0));
    this.icons = [];
    this.flakes = NIGHTS.map((_, k) => (this.open[k] ? this.flake(track, k) : undefined)); // a locked night has no Frost to turn on
    this.times = kept().best.flatMap((s, k) => (s > 0 && this.open[k] ? this.best(track, k, s) : []));
    this.stand(track);
    this.scroll.show(this.chosen, true);
    this.pauser = new Toggle(this, PAUSER);
    this.show();
    this.cameras.main.fadeIn(FADE, ...DARK);
    pickKeys(
      this,
      (by) => this.choose(this.chosen + by),
      () => this.take(this.chosen),
      undefined,
      { KeyF: () => this.freeze(this.chosen) },
    );
  }

  /** Night k's Frost toggle; returns its tap target. */
  private flake(map: Phaser.GameObjects.Container, k: number) {
    const { signs, size } = this.way;
    const { y } = signs[k];
    const x = signs[k].x - ASIDE * size;
    const thumb = Math.max(16, THUMB / this.scale.zoom); // art px: a thumb's tap target
    this.icons[k] = this.add
      .image(x, y + 8, "snowflake-off")
      .setOrigin(0.5, 0)
      .setScale(size);
    const right = signs[k].x - (SIGN / 2 + 4) * size; // the sign's own target starts there
    const zone = this.add.zone(Math.min(x + thumb / 2, right), y + 1, thumb, thumb).setOrigin(1, 0);
    this.scroll.tap(zone, () => this.freeze(k));
    map.add([this.icons[k], zone]);
    return zone;
  }

  /** Night k's fastest win: under its sign, or on an upright phone under its snowflake. */
  private best(map: Phaser.GameObjects.Container, k: number, seconds: number) {
    const { signs, size } = this.way;
    const [x, y] = [signs[k].x - (size > 1 ? ASIDE * size : 0), signs[k].y + (size > 1 ? 33 : SIGN + 4)];
    const time = this.add
      .text(x, y, t("best\n{0}", minutes(seconds)), {
        ...STYLE,
        stroke: INK,
        strokeThickness: 3,
        color: "#fde68a",
      })
      .setOrigin(0.5, 0);
    map.add(time);
    return time;
  }

  /** The Wichtel at the chosen sign, nodding while he waits. */
  private stand(map: Phaser.GameObjects.Container) {
    this.wichtel = this.add
      .image(this.besideX(this.chosen), this.feet(this.chosen), "wichtel-idle")
      .setOrigin(0.5, 1)
      .setScale(this.way.size);
    this.wear = new Wear(this, kept().wear);
    map.add([this.wichtel, this.wear.image]);
    let up = false;
    this.time.addEvent({
      delay: NOD * 1000,
      loop: true,
      callback: () => {
        up = !up;
        if (!this.walking) this.wichtel.setTexture(up ? "wichtel-bob" : "wichtel-idle");
      },
    });
  }

  /** Sets the signs as far apart as the view lets them, and again once a phone is turned. */
  private fit() {
    this.way = route(this.scale.width, this.scale.height);
    const turned = () => {
      const { tall, gap, lines } = route(this.scale.width, this.scale.height);
      if (tall || tall !== this.way.tall || gap !== this.way.gap || lines[2] !== this.way.lines[2])
        this.scene.restart({ bought: this.bought });
    };
    this.scale.on("resize", turned);
    this.events.once("shutdown", () => this.scale.off("resize", turned));
  }

  /** Where he stands at sign k: right of it, its snowflake left. */
  private besideX(k: number) {
    return this.way.signs[k].x + (this.way.size > 1 ? 47 : BESIDE);
  }

  /** The ground there: the post's foot, his and the road's. */
  private feet(k: number) {
    return this.way.signs[k].y + SIGN * this.way.size;
  }

  update() {
    this.pauser.draw();
    this.road.draw(this.time.now);
    this.wear.draw(this.wichtel);
  }

  /** The painted road under the lines and signs; a tap on a place does what its sign's does. */
  private paint(card: Phaser.GameObjects.Container) {
    for (const line of card.list as Phaser.GameObjects.Text[]) line.setStroke(INK, 3);
    this.road = new Road(this, card, this.way, this.open);
    if (this.way.tall && this.way.scroll > 0) this.shade(card);
    this.scroll = new Scroll(this, this.road.track, this.way);
    this.road.places.forEach((place, k) => this.scroll.tap(place, () => this.take(k)));
  }

  /** Behind the lines where the places pass under them. */
  private shade(card: Phaser.GameObjects.Container) {
    const { width, height } = this.scale;
    const [top, , , frost] = this.way.lines;
    const over = -Math.round(height / 4);
    const band = (y: number, h: number) =>
      this.add.rectangle(0, y, width, h, 0x0b1118, 0.75).setOrigin(0.5, 0);
    const at = card.getIndex(this.road.track) + 1;
    card.addAt([band(over, top - over + 34), band(frost - 6, over + height - frost + 6)], at);
  }

  /** Sign k on its post; its number when open, else a padlock; a star once won. Returns its frame. */
  private sign(map: Phaser.GameObjects.Container, k: number, won: boolean) {
    const { add } = this;
    const frame = add.rectangle(0, -4, SIGN + 8, SIGN + 6).setOrigin(0.5, 0);
    const board = add.image(0, 0, "sign").setOrigin(0.5, 0);
    const mark = this.open[k]
      ? add.text(0, BOARD, String(k + 1), { ...STYLE, color: "#10141c" }).setOrigin(0.5)
      : add.image(0, BOARD, "lock");
    if (!this.open[k]) board.setTint(0x8ea0bc); // frozen shut
    const post = [frame, board, mark];
    if (won && this.open[k]) post.push(add.image(SIGN / 2 - 1, 1, "star"));
    if (this.starred[k] && this.open[k]) post.push(add.image(1 - SIGN / 2, 1, "frost-star"));
    const { x, y } = this.way.signs[k];
    map.add(add.container(x, y, post).setScale(this.way.size));
    this.scroll.tap(frame, () => this.take(k)); // no hover: Enter keeps its choice
    return frame;
  }

  /** Night k, if its sign is open: he walks under it. */
  private choose(k: number) {
    if (k === this.chosen || this.gone || !this.open[k]) return;
    play("choose");
    this.chosen = k;
    this.walking = true;
    this.wichtel.setFlipX(this.besideX(k) < this.wichtel.x);
    this.tweens.killTweensOf(this.wichtel);
    this.tweens.add({
      targets: this.wichtel,
      x: this.besideX(k),
      y: this.feet(k),
      duration: WALK,
      onUpdate: () =>
        this.wichtel.setTexture(Math.floor(this.time.now / STRIDE) % 2 ? "wichtel-stride" : "wichtel-idle"),
      onComplete: () => {
        this.walking = false;
        this.wichtel.setTexture("wichtel-idle");
      },
    });
    this.scroll.show(k);
    this.show();
  }

  /** Turns Frost on or off for open night k, kept in the save, and chooses it, as the Frost line tells of the chosen night. */
  private freeze(k: number) {
    if (this.gone || !this.open[k]) return;
    if (!toggleFrost(k)) {
      play("refuse");
      return;
    }
    this.frost[k] = !this.frost[k];
    if (k === this.chosen) play("choose");
    this.choose(k);
    this.show();
  }

  /** Starts night k, or a locked sign refuses. */
  private take(k: number) {
    if (this.gone) return;
    if (!this.open[k]) {
      play("refuse");
      return;
    }
    this.gone = true;
    play("door");
    this.scene.start("night", { bought: this.bought, played: k });
  }

  private show() {
    const { name, where } = NIGHTS[this.chosen];
    this.name.setText(`${t(name)}: ${t(where)}`);
    this.frames.forEach((frame, k) => frame.setStrokeStyle(k === this.chosen ? 1 : 0, 0xfde68a));
    this.road.choose(this.chosen);
    this.icons.forEach((icon, k) => icon?.setTexture(this.frost[k] ? "snowflake" : "snowflake-off"));
    this.road.frosted(this.frost);
    const [line, color] = this.frost[this.chosen] ? FROSTED : FROSTY;
    this.frosty.setText(t(line)).setColor(color);
  }
}
