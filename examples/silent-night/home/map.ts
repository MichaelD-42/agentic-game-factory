import Phaser from "phaser";
import { pickKeys } from "../night/cards";
import { NOD } from "../night/figure";
import { DARK, FADE, STYLE, endCard } from "../night/sleepy";
import { play } from "../night/sound";
import { MAX_VIEW } from "../view";
import { NIGHTS, first, open } from "./nights";
import { SIGN_TOP } from "./signs";
import { kept } from "./stash";

const GAP = 56; // px between two signs' middles: five fit an upright phone's 390 px view
const TOP = 34; // px below the title's centre: the signs' top edge
const SIGN = 24; // px: the sign's texture, square
const BOARD = TOP + SIGN_TOP + 5; // the board's middle row, where its number or padlock sits
const FEET = TOP + SIGN; // the ground: the posts' feet, his and the path's
const BESIDE = -26; // px from a sign's middle where he stands, left of its frame: under it his hat hit the board
const WALK = 220; // ms he walks to a newly chosen sign
const STRIDE = 140; // ms per walk frame, as in the night

/** Sign k's middle, px from the title's centre. */
const signX = (k: number) => (k - (NIGHTS.length - 1) / 2) * GAP;

/** After the hut's door: the road to Santa, a sign per night; left and right choose an open night, Enter, Space or a tap starts it. */
export class MapScene extends Phaser.Scene {
  chosen!: number; // the night Enter starts, 0 for night 1, read by tests
  open!: boolean[]; // each night's sign, open or locked, read by tests
  private bought!: boolean;
  private gone!: boolean; // the map starts one night: a key and a tap can share a frame
  private frames!: Phaser.GameObjects.Rectangle[];
  private name!: Phaser.GameObjects.Text;
  private wichtel!: Phaser.GameObjects.Image;
  private walking = false;

  constructor() {
    super("map");
  }

  /** `bought`: handed on to the night, which shows the perks owned after a buy. */
  create({ bought = false }: { bought?: boolean }) {
    this.add.tileSprite(0, 0, MAX_VIEW, MAX_VIEW, "snow").setOrigin(0);
    const { nights } = kept();
    this.bought = bought;
    this.gone = false;
    this.open = NIGHTS.map((_, k) => open(k, nights));
    this.chosen = first(nights);
    const { text } = endCard(
      this,
      0.5,
      [
        ["The road to Santa", "#fde68a"],
        ["", "#eef4f8"],
        ["Arrows + Enter, or tap a sign", "#a9bcd6"],
      ],
      0,
    );
    this.name = text.list[1] as Phaser.GameObjects.Text;
    this.frames = NIGHTS.map((_, k) => this.sign(text, k, k < nights));
    this.wichtel = this.add.image(signX(this.chosen) + BESIDE, FEET, "wichtel-idle").setOrigin(0.5, 1);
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
    this.show();
    this.cameras.main.fadeIn(FADE, ...DARK);
    pickKeys(
      this,
      (by) => this.choose(this.chosen + by),
      () => this.take(this.chosen),
    );
  }

  /** Sign k on its post, with the trodden path to the next one; its number when open, else a padlock; a star once won. Returns its frame. */
  private sign(map: Phaser.GameObjects.Container, k: number, won: boolean) {
    const { add } = this;
    const x = signX(k);
    if (k < NIGHTS.length - 1) {
      for (let i = 0; x + 8 + 6 * i < signX(k + 1) - 8; i++) {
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
    frame.setInteractive({ useHandCursor: true }).on("pointerdown", () => this.take(k)); // no hover: Enter keeps its choice
    return frame;
  }

  /** Night k, if its sign is open: he walks under it. */
  private choose(k: number) {
    if (k === this.chosen || this.gone || !this.open[k]) return;
    play("choose");
    this.chosen = k;
    this.walking = true;
    this.wichtel.setFlipX(signX(k) + BESIDE < this.wichtel.x);
    this.tweens.killTweensOf(this.wichtel);
    this.tweens.add({
      targets: this.wichtel,
      x: signX(k) + BESIDE,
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
    this.name.setText(`${number}: ${where}`);
    this.frames.forEach((frame, k) => frame.setStrokeStyle(1, k === this.chosen ? 0xfde68a : 0x6d84a8));
  }
}
