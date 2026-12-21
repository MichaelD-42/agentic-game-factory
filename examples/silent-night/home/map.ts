import { t } from "../lang";
import Phaser from "phaser";
import { pickKeys } from "../night/cards";
import { NOD } from "../night/figure";
import { DARK, FADE, STYLE, endCard } from "../night/sleepy";
import { play } from "../night/sound";
import { PAUSER } from "../night/pause";
import { THUMB, Toggle } from "../night/toggles";
import { Road } from "./rooms";
import { NIGHTS, first, open } from "./nights";
import { SIGN_TOP } from "./signs";
import { kept, toggleFrost } from "./stash";

const WIDE = 72; // px between two signs' middles, one painted place wide: five fit an upright phone's 375 px view
const ENDS = 72; // px of the view the outer two signs and he beside the first need past their middles
/** px between two signs' middles in a view `width` px wide: closer on the narrowest phones. */
const spacing = (width: number) => Math.min(WIDE, Math.floor((width - ENDS) / (NIGHTS.length - 1)));
const TOP = 34; // px below the title's centre: the signs' top edge
const SIGN = 24; // px: the sign's texture, square
const BOARD = TOP + SIGN_TOP + 5; // the board's middle row, where its number or padlock sits
const FEET = TOP + SIGN; // the ground: the posts' feet, his and the path's
const BESIDE = -26; // px from a sign's middle where he stands, left of its frame: under it his hat hit the board
const WALK = 220; // ms he walks to a newly chosen sign
const STRIDE = 140; // ms per walk frame, as in the night
const FLAKE = FEET + 3; // the snowflake's top, under the sign's post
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
  frosty!: Phaser.GameObjects.Text; // the Frost line, read by tests
  private bought!: boolean;
  private gone!: boolean; // the map starts one night: a key and a tap can share a frame
  frames!: Phaser.GameObjects.Rectangle[]; // read by tests
  pauser!: Toggle; // read by tests
  road!: Road; // read by tests
  private name!: Phaser.GameObjects.Text;
  private wichtel!: Phaser.GameObjects.Image;
  private walking = false;
  private gap = WIDE;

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
    this.paint(text);
    this.frosty = this.add
      .text(0, FLAKE + 17, "", { ...STYLE, stroke: INK, strokeThickness: 3 })
      .setOrigin(0.5, 0); // under the snowflakes, clear of the signs
    text.add(this.frosty);
    this.frames = NIGHTS.map((_, k) => this.sign(text, k, k < nights));
    this.icons = [];
    this.flakes = NIGHTS.map((_, k) => {
      if (!this.open[k]) return undefined; // a locked night has no Frost to turn on
      this.icons[k] = this.add.image(this.signX(k), FLAKE, "snowflake-off").setOrigin(0.5, 0);
      const tall = Math.max(16, THUMB / this.scale.zoom); // art px: a thumb's tap target, from under the post down
      const zone = this.add.zone(this.signX(k), FEET + 1, this.gap - 4, tall).setOrigin(0.5, 0);
      zone.setInteractive({ useHandCursor: true }).on("pointerdown", () => this.freeze(k));
      text.add([this.icons[k], zone]);
      return zone;
    });
    this.wichtel = this.add.image(this.signX(this.chosen) + BESIDE, FEET, "wichtel-idle").setOrigin(0.5, 1);
    text.add(this.wichtel);
    let up = false;
    this.time.addEvent({
      delay: NOD * 1000,
      loop: true,
      callback: () => {
        up = !up;
        if (!this.walking) this.wichtel.setTexture(up ? "wichtel-bob" : "wichtel-idle");
      },
    });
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

  /** Sets the signs as far apart as the view lets them, and again once a phone is turned. */
  private fit() {
    this.gap = spacing(this.scale.width);
    const turned = () => {
      if (spacing(this.scale.width) !== this.gap) this.scene.restart({ bought: this.bought });
    };
    this.scale.on("resize", turned);
    this.events.once("shutdown", () => this.scale.off("resize", turned));
  }

  /** Sign k's middle, px from the title's centre. */
  private signX(k: number) {
    return (k - (NIGHTS.length - 1) / 2) * this.gap;
  }

  update() {
    this.pauser.draw();
    this.road.draw(this.time.now);
  }

  /** The painted road under the lines and signs; a tap on a place does what its sign's does. */
  private paint(card: Phaser.GameObjects.Container) {
    for (const line of card.list as Phaser.GameObjects.Text[]) line.setStroke(INK, 3);
    const xs = NIGHTS.map((_, k) => this.signX(k));
    this.road = new Road(this, card, xs, this.open);
    this.road.places.forEach((place, k) =>
      place.setInteractive({ useHandCursor: true }).on("pointerdown", () => this.take(k)),
    );
  }

  /** Sign k on its post, with the trodden path to the next one; its number when open, else a padlock; a star once won. Returns its frame. */
  private sign(map: Phaser.GameObjects.Container, k: number, won: boolean) {
    const { add } = this;
    const x = this.signX(k);
    if (k < NIGHTS.length - 1) {
      for (let i = 0; x + 8 + 6 * i < this.signX(k + 1) - 8; i++) {
        map.add(add.image(x + 8 + 6 * i, FEET - 2 - (i % 2), "print").setAlpha(this.open[k + 1] ? 1 : 0.4));
      }
    }
    const frame = add.rectangle(x, TOP - 4, SIGN + 8, SIGN + 6).setOrigin(0.5, 0);
    const board = add.image(x, TOP, "sign").setOrigin(0.5, 0);
    const mark = this.open[k]
      ? add.text(x, BOARD, String(k + 1), { ...STYLE, color: "#10141c" }).setOrigin(0.5)
      : add.image(x - 3, BOARD - 4, "lock").setOrigin(0);
    if (!this.open[k]) board.setTint(0x8ea0bc); // frozen shut
    map.add([frame, board, mark]);
    if (won && this.open[k]) map.add(add.image(x + SIGN / 2 - 1, TOP + 1, "star"));
    if (this.starred[k] && this.open[k]) map.add(add.image(x - SIGN / 2 + 1, TOP + 1, "frost-star"));
    frame.setInteractive({ useHandCursor: true }).on("pointerdown", () => this.take(k)); // no hover: Enter keeps its choice
    return frame;
  }

  /** Night k, if its sign is open: he walks under it. */
  private choose(k: number) {
    if (k === this.chosen || this.gone || !this.open[k]) return;
    play("choose");
    this.chosen = k;
    this.walking = true;
    this.wichtel.setFlipX(this.signX(k) + BESIDE < this.wichtel.x);
    this.tweens.killTweensOf(this.wichtel);
    this.tweens.add({
      targets: this.wichtel,
      x: this.signX(k) + BESIDE,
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
