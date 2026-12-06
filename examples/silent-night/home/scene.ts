import Phaser from "phaser";
import { bake } from "../night/art";
import { pickKeys } from "../night/cards";
import { DARK, DEAF, FADE, STYLE, endCard } from "../night/sleepy";
import { RADIUS } from "../night/stick";
import { MAX_VIEW } from "../view";
import { PERKS, buy, price, type Perk, type Stash } from "./perks";
import { kept, save } from "./stash";
import { ELVES } from "./elves";
import { music } from "../night/music";
import { play } from "../night/sound";
import { SPEAKER, Toggle } from "../night/toggles";

// [texture, x, y] from the title's centre down to each sprite's base, drawn in this order, at 1x on the art grid
export const YARD: [string, number, number][] = [
  ["fir-snowy", -46, 96],
  ["fir-mid-dusted", 44, 92],
  ["hut-lit", 0, 100],
  ["wichtel-idle", 16, 101],
];
// Each perk's icon, name and effect; the magnet shows crumbs, as the mitten is the level-up's quick hands
const SHOP: Record<Perk, [string, string, string]> = {
  cocoa: ["mug", "Cocoa", "+1 mug"],
  magnet: ["crumb", "Magnet", "Pull far"],
  boots: ["boot", "Boots", "Faster"],
  cards: ["card", "4th card", "+1 card"],
};
const SAYS_X = -62; // px from the title's centre: the right edge of the newest elf's lines, left of the yard
const SAYS_Y = 68; // and their middle, beside the yard and above the cards
const SAYS_W = 168; // px: 21 characters
const KEYS = Object.keys(PERKS) as Perk[];
const DOOR = KEYS.length; // the choice after the perks: the hut's door
const W = 72; // px: a perk card, 9 characters
const H = 62;
const GAP = 8;
const TOP = 110; // px below the title's centre: the cards' top edge, under the yard
const COUNT = 500; // ms tonight's crumbs count up onto the total, done before the hut takes input
const DOOR_X = 0; // px from the title's centre: the middle of the hut's door, 4 by 9 px above its sill at 99
const SILL = 99;
const STRIDE = 140; // ms per walk frame, as in the night
const LIGHT = 200; // ms the door lights up before he walks, or he covers it before it shows
const STEP = 300; // ms the Wichtel walks from beside the hut to its door
const GONE = 150; // ms he fades into the doorway, then the night starts

/** Between nights: the Wichtel's hut shows the crumbs kept and sells perks; left and right choose, Enter, Space or a tap buys or takes the door. */
export class HomeScene extends Phaser.Scene {
  stash!: Stash; // read by tests
  elves!: string[]; // the freed elves' names, read by tests
  speaker!: Toggle; // read by tests
  count!: Phaser.GameObjects.Text; // the crumbs kept, read by tests
  tonight!: Phaser.GameObjects.Text; // "+N tonight" over the count after a night, read by tests
  glow!: Phaser.GameObjects.Rectangle; // the door's candlelight as he leaves, read by tests
  wichtel!: Phaser.GameObjects.Image; // read by tests
  private credits!: Phaser.GameObjects.Text;
  private chosen!: number;
  private gone!: boolean; // the door starts one night: a key and a tap can share a frame
  private halo!: Phaser.GameObjects.Rectangle; // the candlelight spilling round the door, behind him as he steps in
  private hint!: Phaser.GameObjects.Text; // what Enter does on the chosen frame
  private frames!: Phaser.GameObjects.Rectangle[]; // each perk's, then the door's
  private lines!: [Phaser.GameObjects.Text, Phaser.GameObjects.Text][]; // each perk's tier and price

  constructor() {
    super("home");
  }

  /** `tonight`: the crumbs the night just played kept, 0 or missing when the hut opens from the menu. */
  create({ tonight = 0 }: { tonight?: number }) {
    bake(this, RADIUS); // the game can open here, before any night baked the art
    this.add.tileSprite(0, 0, MAX_VIEW, MAX_VIEW, "snow").setOrigin(0);
    this.stash = kept();
    this.chosen = DOOR;
    this.gone = false;
    this.frames = [];
    this.lines = [];
    const { text } = endCard(
      this,
      0.5,
      [
        ["Home in the hut", "#fde68a"],
        [tonight > 0 ? `+${tonight} tonight` : "", "#fde68a"],
        ["", "#eef4f8"],
        ["", "#a9bcd6"],
      ],
      DEAF,
    );
    [, this.tonight, this.count, this.hint] = text.list as Phaser.GameObjects.Text[];
    this.yard(text);
    this.welcome(text);
    this.shop(text);
    const door = this.add.rectangle(4, 82, 48, 40); // around the hut and the Wichtel beside it, unfilled
    text.add(door);
    this.frames.push(door);
    this.frames.forEach((frame, i) => {
      // a resting mouse must not move the keys' choice off the door, or Enter never starts the night
      frame.setInteractive({ useHandCursor: true }).on("pointerdown", () => this.take(i));
    });
    this.speaker = new Toggle(this, SPEAKER);
    this.credits = this.creditsLink();
    music("calm");
    this.show();
    this.cameras.main.fadeIn(FADE, ...DARK);
    if (tonight > 0) this.countUp(this.stash.crumbs - tonight);
    this.input.enabled = false;
    this.time.delayedCall(DEAF, () => {
      this.input.enabled = true;
      this.input.keyboard?.on("keydown-C", () => this.toCredits());
      pickKeys(
        this,
        (by) => this.choose((this.chosen + by + this.frames.length) % this.frames.length),
        () => this.take(this.chosen),
      );
    });
  }

  /** A card per perk, under the yard: its icon, name, effect, tier and price. */
  private shop(cards: Phaser.GameObjects.Container) {
    KEYS.forEach((k, i) => {
      const x = (i - (KEYS.length - 1) / 2) * (W + GAP);
      const [icon, name, effect] = SHOP[k];
      const frame = this.add.rectangle(x, TOP, W, H, 0x232f45).setOrigin(0.5, 0);
      const tier = this.add.text(x, TOP + 42, "", { ...STYLE, color: "#f472b6" }).setOrigin(0.5, 0);
      const cost = this.add.text(x, TOP + 52, "", STYLE).setOrigin(0.5, 0);
      cards.add([
        frame,
        this.add.image(x, TOP + 12, icon).setScale(2),
        this.add.text(x, TOP + 22, name, { ...STYLE, color: "#eef4f8" }).setOrigin(0.5, 0),
        this.add.text(x, TOP + 32, effect, { ...STYLE, color: "#a9bcd6" }).setOrigin(0.5, 0),
        tier,
        cost,
      ]);
      this.frames.push(frame);
      this.lines.push([tier, cost]);
    });
  }

  update() {
    this.speaker.draw();
    this.credits.setPosition(this.scale.width, this.scale.height); // the view can resize
  }

  /** Bottom right, as C does; placed by update(). */
  private creditsLink() {
    return this.add
      .text(0, 0, "C: credits", { ...STYLE, color: "#a9bcd6", padding: { x: 8, y: 12 } }) // room for a thumb
      .setOrigin(1)
      .setInteractive()
      .on("pointerdown", () => this.toCredits());
  }

  private toCredits() {
    if (!this.gone) this.scene.start("credits"); // once he walks to the door, only the night comes next
  }

  /** The hut, its trees and the Wichtel, with the door's light, dark until he leaves, between the hut and him. */
  private yard(yard: Phaser.GameObjects.Container) {
    for (const [key, x, y] of YARD) {
      const image = this.add.image(x, y, key).setOrigin(0.5, 1);
      yard.add(image);
      if (key === "wichtel-idle") this.wichtel = image;
      if (key !== "hut-lit") continue;
      this.halo = this.add
        .rectangle(DOOR_X, SILL + 1, 10, 13, 0xfde68a)
        .setOrigin(0.5, 1)
        .setAlpha(0);
      this.glow = this.add.rectangle(DOOR_X, SILL, 4, 9, 0xfde68a).setOrigin(0.5, 1).setAlpha(0);
      yard.add([this.halo, this.glow]);
    }
  }

  /** The total counts up from `from` to the crumbs kept; done before input, so a buy never races it. */
  private countUp(from: number) {
    const to = this.stash.crumbs;
    this.count.setText(`${from} crumbs kept`);
    this.tweens.addCounter({
      from,
      to,
      duration: COUNT,
      onUpdate: (tween) => this.count.setText(`${Math.round(tween.getValue() ?? to)} crumbs kept`),
    });
  }

  /** The door glows in candle yellow, the Wichtel walks into it, then the night starts. */
  private leave() {
    this.tweens.add({ targets: this.glow, alpha: 1, duration: LIGHT });
    this.tweens.add({ targets: this.halo, alpha: 0.35, duration: LIGHT });
    this.wichtel.setFlipX(true); // he faces right; the door is on his left
    this.tweens.add({
      targets: this.wichtel,
      x: DOOR_X,
      y: SILL,
      delay: LIGHT,
      duration: STEP,
      onUpdate: () =>
        this.wichtel.setTexture(Math.floor(this.time.now / STRIDE) % 2 ? "wichtel-stride" : "wichtel-idle"),
      onComplete: () => {
        this.wichtel.setTexture("wichtel-idle");
        this.tweens.add({
          targets: this.wichtel,
          alpha: 0,
          duration: GONE,
          onComplete: () => this.scene.start("night"),
        });
      },
    });
  }

  /** Each freed elf stands in the yard, and the newest says her lines beside it. */
  private welcome(yard: Phaser.GameObjects.Container) {
    const freed = ELVES.slice(0, this.stash.nights);
    this.elves = freed.map((elf) => elf.name);
    for (const { sprite, home } of freed) yard.add(this.add.image(...home, sprite).setOrigin(0.5, 1));
    const newest = freed.at(-1);
    if (!newest) return;
    yard.add(
      this.add
        .text(SAYS_X, SAYS_Y, [`${newest.name}: ${newest.lines[0]}`, "", newest.lines[1]], {
          ...STYLE,
          color: "#eef4f8",
          align: "right",
          lineSpacing: 3,
          wordWrap: { width: SAYS_W },
        })
        .setOrigin(1, 0.5),
    );
  }

  private choose(i: number) {
    if (i !== this.chosen) play("choose");
    this.chosen = i;
    this.show();
  }

  /** Buys perk i and saves it, or at the door starts a fresh night. */
  private take(i: number) {
    if (this.gone) return; // he is on his way out: no buy behind his back
    if (i === DOOR) {
      this.gone = true;
      play("door");
      this.leave();
    } else if (buy(this.stash, KEYS[i])) {
      save(this.stash);
      play("take");
    } else play("refuse");
    this.show();
  }

  /** The crumbs kept, each perk's tier and price, dimmed when out of reach, and the chosen frame. */
  private show() {
    const { crumbs, perks } = this.stash;
    this.count.setText(`${crumbs} crumbs kept`);
    KEYS.forEach((k, i) => {
      const [tier, cost] = this.lines[i];
      const next = price(perks, k);
      tier.setText(`Lv ${perks[k]}/${PERKS[k].length}`);
      cost
        .setText(next === undefined ? "Max" : String(next))
        .setColor(next === undefined ? "#f472b6" : next <= crumbs ? "#fde68a" : "#6d84a8");
    });
    this.hint.setText(this.chosen === DOOR ? "Enter or tap the hut: start the night" : "Arrows + Enter: buy");
    this.frames.forEach((frame, i) => {
      frame.setStrokeStyle(1, i === this.chosen ? 0xfde68a : 0x6d84a8); // the door's too, so a touch player sees the way out
    });
  }
}
