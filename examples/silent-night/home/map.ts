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
import { Road } from "./rooms";
import { route, type Route } from "./route";
import { NIGHTS, first, open } from "./nights";
import { SIGN_TOP } from "./signs";
import { kept, toggleFrost } from "./stash";

const SIGN = 24; // px: the sign's texture, square
const BOARD = SIGN_TOP + 5; // px below its top: the board's middle row, where its number or padlock sits
const BESIDE = -26; // px from a sign's middle where he stands, left of its frame: under it his hat hit the board
const WALK = 220; // ms he walks to a newly chosen sign
const STRIDE = 140; // ms per walk frame, as in the night
const UNDER = 3; // px under a sign's post its snowflake starts
const ASIDE = 54; // px beside a sign its snowflake is on an upright phone, where he stands on the other side
const STEPS = 6; // px between two footprints of the path
const PAST = 8; // px from a sign's middle they start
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
  private way!: Route;

  constructor() {
    super("map");
  }

  /** `bought`: handed on to the night, which shows the perks owned after a buy. */
  create({ bought = false }: { bought?: boolean }) {
    const { nights, frost, frosted } = kept();
    this.bought = bought;
    this.gone = false;
    this.fit();
    this.open = NIGHTS.map((_, k) => open(k, nights));
    this.frost = NIGHTS.map((_, k) => (frost & (1 << k)) !== 0);
    this.starred = NIGHTS.map((_, k) => (frosted & (1 << k)) !== 0);
    this.chosen = first(nights);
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
    this.frames = NIGHTS.map((_, k) => this.sign(text, k, k < nights));
    this.icons = [];
    this.flakes = NIGHTS.map((_, k) => (this.open[k] ? this.flake(text, k) : undefined)); // a locked night has no Frost to turn on
    this.times = kept().best.flatMap((s, k) => (s > 0 && this.open[k] ? this.best(text, k, s) : []));
    this.stand(text);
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
    const { tall, gap, signs, size } = this.way;
    const x = signs[k].x - (tall ? ASIDE : 0);
    const y = signs[k].y + (tall ? 0 : SIGN); // from under the post down, or beside it
    const thumb = Math.max(16, THUMB / this.scale.zoom); // art px: a thumb's tap target
    this.icons[k] = this.add
      .image(x, y + (tall ? 8 : UNDER), "snowflake-off")
      .setOrigin(0.5, 0)
      .setScale(size);
    const zone = this.add.zone(x, y + 1, tall ? thumb : gap - 4, thumb).setOrigin(0.5, 0);
    zone.setInteractive({ useHandCursor: true }).on("pointerdown", () => this.freeze(k));
    map.add([this.icons[k], zone]);
    return zone;
  }

  /** Night k's fastest win: under its place, or on an upright phone under its snowflake. */
  private best(map: Phaser.GameObjects.Container, k: number, seconds: number) {
    const { tall, signs, places } = this.way;
    const [x, y] = tall ? [signs[k].x - ASIDE, signs[k].y + 33] : [places[k].x, places[k].y + 74];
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
      const { tall, gap } = route(this.scale.width, this.scale.height);
      if (tall || tall !== this.way.tall || gap !== this.way.gap) this.scene.restart({ bought: this.bought });
    };
    this.scale.on("resize", turned);
    this.events.once("shutdown", () => this.scale.off("resize", turned));
  }

  /** Where he stands at sign k: left of it, or on an upright phone right of it, its snowflake left. */
  private besideX(k: number) {
    return this.way.signs[k].x + (this.way.tall ? -1.8 * BESIDE : BESIDE);
  }

  /** The ground there: the post's foot, his and the path's. */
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
    this.road.places.forEach((place, k) =>
      place.setInteractive({ useHandCursor: true }).on("pointerdown", () => this.take(k)),
    );
  }

  /** The trodden path from sign k to the next one, under the places. */
  private path(map: Phaser.GameObjects.Container, k: number) {
    const { signs, size } = this.way;
    const { x, y } = signs[k];
    const [dx, dy] = [signs[k + 1].x - x, signs[k + 1].y - y];
    const long = Math.hypot(dx, dy);
    for (let d = PAST, i = 0; d < long - PAST; d += STEPS * size, i++) {
      const print = this.add
        .image(x + (dx * d) / long, y + (SIGN - 2 - (i % 2)) * size + (dy * d) / long, "print")
        .setScale(size)
        .setAlpha(this.open[k + 1] ? 1 : 0.4);
      map.addAt(print, map.getIndex(this.road.places[0]));
    }
  }

  /** Sign k on its post, with the path to the next one; its number when open, else a padlock; a star once won. Returns its frame. */
  private sign(map: Phaser.GameObjects.Container, k: number, won: boolean) {
    const { add } = this;
    if (k < NIGHTS.length - 1) this.path(map, k);
    const frame = add.rectangle(0, -4, SIGN + 8, SIGN + 6).setOrigin(0.5, 0);
    const board = add.image(0, 0, "sign").setOrigin(0.5, 0);
    const mark = this.open[k]
      ? add.text(0, BOARD, String(k + 1), { ...STYLE, color: "#10141c" }).setOrigin(0.5)
      : add.image(-3, BOARD - 4, "lock").setOrigin(0);
    if (!this.open[k]) board.setTint(0x8ea0bc); // frozen shut
    const post = [frame, board, mark];
    if (won && this.open[k]) post.push(add.image(SIGN / 2 - 1, 1, "star"));
    if (this.starred[k] && this.open[k]) post.push(add.image(1 - SIGN / 2, 1, "frost-star"));
    const { x, y } = this.way.signs[k];
    map.add(add.container(x, y, post).setScale(this.way.size));
    frame.setInteractive({ useHandCursor: true }).on("pointerdown", () => this.take(k)); // no hover: Enter keeps its choice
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
    const [number, where] = NIGHTS[this.chosen];
    this.name.setText(`${t(number)}: ${t(where)}`);
    this.frames.forEach((frame, k) => frame.setStrokeStyle(1, k === this.chosen ? 0xfde68a : 0x6d84a8));
    this.road.choose(this.chosen);
    this.icons.forEach((icon, k) => icon?.setTexture(this.frost[k] ? "snowflake" : "snowflake-off"));
    this.road.frosted(this.frost);
    const [line, color] = this.frost[this.chosen] ? FROSTED : FROSTY;
    this.frosty.setText(t(line)).setColor(color);
  }
}
