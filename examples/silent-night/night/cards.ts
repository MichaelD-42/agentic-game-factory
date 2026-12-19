import Phaser from "phaser";
import {
  EVOLUTIONS,
  TOP,
  banish,
  isEvolution,
  isGift,
  type Evolution,
  type Tiers,
  type Upgrade,
} from "./gifts";
import { pick } from "./night";
import type { NightScene } from "./scene";
import { music } from "./music";
import { play, sound } from "./sound";

const W = 104; // px: a card, 12 characters with a margin; four fit the 480 px view
const H = 120;
const GAP = 8;
const LIFT = 4; // px the chosen card rises
const NUDGE = 3; // px a refused card shakes to each side, as the hut's
const FADE = 150; // ms the cards fade in over the night
const DEAF = 300; // ms the cards ignore input, so a key or tap meant for the night can't pick blind
const STYLE = { fontFamily: '"Press Start 2P"', fontSize: "8px", align: "center", lineSpacing: 2 };

type Card = [string, number, string, string]; // icon, icon scale, name and effect

/** Each upgrade's card but the evolutions'. */
const PLAIN: Record<Exclude<Upgrade, Evolution>, Card> = {
  count: ["cookies", 3, "More cookies", "+1 cookie a throw"],
  power: ["cookie", 3, "Big cookies", "Calms faster"],
  quick: ["mitten", 3, "Quick hands", "Faster throws"],
  aura: ["sparkle", 3, "Glitter aura", "Calms grumps nearby"],
  cane: ["cane", 3, "Candy cane", "Flies out and back"],
  hug: ["snowball", 3, "Snowball hug", "Lobbed, hugs all near"],
  bells: ["bell", 3, "Jingle bells", "Rings grumps back"],
  icicle: ["icicle", 3, "Icicle", "Flies through grumps"],
  toy: ["toy", 3, "Wind-up toy", "Walks to a grump, pops"],
  baubles: ["bauble", 3, "Baubles", "Dropped, pop on grumps"],
  star: ["xmas-star", 3, "Christmas star", "Its beam sweeps round"],
  reindeer: ["reindeer", 2, "Reindeer", "Gallops across, calms"],
  scarf: ["scarf", 3, "Warm scarf", "+8 % walk speed"],
  lantern: ["lantern", 3, "Lantern", "Gifts reach farther"],
  sock: ["sock", 3, "Lucky sock", "Calmed grumps drop more"],
  cocoa: ["mug", 3, "Hot cocoa", "+1 mug"],
};

/** An evolution's card: its gift's icon, and the pair at the top tier as its effect ("Icicle 5 + Quick hands 5"). */
function evolved(e: Evolution, name: string): Card {
  const [gift, half] = EVOLUTIONS[e];
  const [icon, scale, giftName] = PLAIN[gift];
  return [icon, scale, name, `${giftName} ${TOP} + ${PLAIN[half][2]} ${TOP}`];
}

const CARDS: Record<Upgrade, Card> = {
  ...PLAIN,
  fight: evolved("fight", "Snowball fight"),
  parade: evolved("parade", "Toy parade"),
  blizzard: evolved("blizzard", "Blizzard"),
  whirl: evolved("whirl", "Candy whirl"),
  lights: evolved("lights", "Northern lights"),
  sleigh: evolved("sleigh", "Sleigh bells"),
  herd: evolved("herd", "Reindeer herd"),
  northstar: evolved("northstar", "Northern star"),
  garland: evolved("garland", "Bauble garland"),
};

/** The line under a card's name: its next tier, "New gift" for a gift not yet taken, "Evolution", nothing for cocoa. */
function label(u: Upgrade, tiers: Tiers) {
  if (u === "cocoa") return "";
  if (isEvolution(u)) return "Evolution";
  if (isGift(u) && tiers[u] === 0) return "New gift";
  return `Lv ${tiers[u] + 1}/${TOP}`;
}

const ACROSS: Record<string, number> = { ArrowLeft: -1, KeyA: -1, ArrowRight: 1, KeyD: 1 };
const DOWN: Record<string, number> = { ArrowUp: -1, KeyW: -1, ArrowDown: 1, KeyS: 1 };

/** The arrows or WASD step through a row or list of choices, up and down by `turn` where one is given, Enter or Space takes,
 * and each key code in `more` does its own; each key event once, as Phaser 4.2.1 runs a frame's key events again with each new one. */
export function pickKeys(
  scene: Phaser.Scene,
  step: (by: number) => void,
  take: () => void,
  turn: (by: number) => void = step,
  more: Record<string, () => void> = {},
) {
  const seen = new WeakSet<KeyboardEvent>();
  scene.input.keyboard?.on("keydown", (event: KeyboardEvent) => {
    if (seen.has(event) || event.repeat) return;
    seen.add(event);
    const by = ACROSS[event.code] ?? 0;
    if (by) step(by);
    const down = DOWN[event.code] ?? 0;
    if (down) turn(down);
    if (event.code === "Enter" || event.code === "Space") take();
    more[event.code]?.();
  });
}

/** Over the paused night: the open offer as cards; left and right choose, Enter or Space takes, a tap takes that card;
 * B banishes the chosen card; a tap on the button under them arms it, and the next tap on a card banishes that card, as
 * touch has no hover to choose with; the Banishes left show in the row's top right corner. */
export class CardsScene extends Phaser.Scene {
  count!: Phaser.GameObjects.Text; // the Banishes left, read by tests
  names: Phaser.GameObjects.Text[] = []; // each card's name, read by tests
  button!: Phaser.GameObjects.Text; // "B: Banish", read by tests
  private armed = false; // the button was tapped: the next card tapped is banished, not taken
  private chosen = 0;
  private top = 0; // px: the card row's top edge
  private cards: Phaser.GameObjects.Container[] = [];
  private shakes: Phaser.Tweens.Tween[] = []; // each refused card's last shake, by card
  private frames: Phaser.GameObjects.Rectangle[] = [];
  private faces: [Phaser.GameObjects.Image, Phaser.GameObjects.Text, Phaser.GameObjects.Text][] = []; // icon, tier, effect

  constructor() {
    super("cards");
  }

  create() {
    const scene = this.scene.get("night") as NightScene;
    const { offer, tiers } = scene.night;
    music(sound.mood); // the choice is a breather
    this.chosen = 0;
    this.cards = [];
    this.shakes = [];
    this.frames = [];
    this.names = [];
    this.faces = [];
    this.armed = false;
    const dim = this.add.rectangle(0, 0, 1, 1, 0x0b1118, 0.8).setOrigin(0);
    const title = this.add.text(0, 0, "Joy! Pick one", { ...STYLE, color: "#fde68a" }).setOrigin(0.5, 0);
    const hint = this.add
      .text(0, 0, "Arrows + Enter, or tap a card", { ...STYLE, color: "#6d84a8" })
      .setOrigin(0.5, 0);
    const badge = this.add.image(0, 0, "banish").setOrigin(1, 0.5);
    this.count = this.add.text(0, 0, "", { ...STYLE, color: "#eef4f8" }).setOrigin(1, 0);
    this.button = this.add
      .text(0, 0, "B: Banish", { ...STYLE, backgroundColor: "#232f45", padding: { x: 4, y: 4 } }) // room for a thumb
      .setOrigin(0.5, 0)
      .setInteractive({ useHandCursor: true })
      .on("pointerdown", () => this.arm());
    offer.forEach((_, k) => this.card(k, tiers));
    this.counted();
    const layout = () => {
      const { width, height } = this.scale;
      dim.setSize(width, height);
      this.top = Math.round(height / 2 - H / 2);
      title.setPosition(Math.round(width / 2), this.top - 20);
      hint.setPosition(Math.round(width / 2), this.top + H + 12);
      this.button.setPosition(Math.round(width / 2), this.top + H + 24);
      const right = Math.round(width / 2 + (Math.max(this.cards.length, 3) * (W + GAP) - GAP) / 2); // clear of the title with one card
      this.count.setPosition(right, this.top - 20);
      badge.setPosition(right - this.count.width - 2, this.top - 16);
      this.shakes.forEach((shake) => shake.stop()); // or it carries its card back to the old x
      this.cards.forEach(
        (card, k) => (card.x = Math.round(width / 2 + (k - (this.cards.length - 1) / 2) * (W + GAP))),
      );
      this.choose(this.chosen);
    };
    layout();
    this.scale.on("resize", layout);
    this.events.once("shutdown", () => this.scale.off("resize", layout));
    this.input.enabled = false;
    for (const shown of [dim, title, hint, badge, this.count, this.button, ...this.cards]) {
      this.tweens.add({ targets: shown, alpha: { from: 0, to: shown.alpha }, duration: FADE });
    }
    this.time.delayedCall(DEAF, () => {
      this.input.enabled = true;
      pickKeys(
        this,
        (by) => this.choose((this.chosen + by + this.cards.length) % this.cards.length),
        () => this.take(this.chosen),
        undefined,
        { KeyB: () => this.banish() },
      );
    });
  }

  /** Card k, its face dealt from the offer; a hover chooses it, a tap takes it. */
  private card(k: number, tiers: Tiers) {
    const frame = this.add.rectangle(0, 0, W, H, 0x232f45).setOrigin(0.5, 0).setStrokeStyle(1, 0x6d84a8);
    const wrap = { width: W - 2 }; // 12 characters of 8 px fit on a line
    const face: [Phaser.GameObjects.Image, Phaser.GameObjects.Text, Phaser.GameObjects.Text] = [
      this.add.image(0, 26, "card"),
      this.add.text(0, 64, "", { ...STYLE, color: "#f472b6" }).setOrigin(0.5, 0),
      this.add.text(0, 80, "", { ...STYLE, color: "#a9bcd6", wordWrap: wrap }).setOrigin(0.5, 0),
    ];
    const name = this.add.text(0, 60, "", { ...STYLE, color: "#eef4f8", wordWrap: wrap }).setOrigin(0.5, 1); // a two-line name grows up, clear of its tier
    this.frames.push(frame);
    this.faces.push(face);
    this.names.push(name);
    this.cards.push(this.add.container(0, 0, [frame, face[0], name, face[1], face[2]]));
    this.deal(k, tiers);
    frame.setInteractive().on("pointerover", () => this.choose(k));
    frame.on("pointerdown", () => (this.armed ? this.banish(k) : this.take(k)));
  }

  private choose(k: number) {
    if (k !== this.chosen) play("choose");
    this.chosen = k;
    this.frames.forEach((frame, j) => frame.setStrokeStyle(1, j === k ? 0xfde68a : 0x6d84a8));
    this.cards.forEach((card, j) => (card.y = this.top - (j === k ? LIFT : 0)));
    this.counted();
  }

  /** Card k shows the offer's upgrade k. */
  private deal(k: number, tiers: Tiers) {
    const u = (this.scene.get("night") as NightScene).night.offer[k];
    const [icon, scale, name, effect] = CARDS[u];
    const [image, tier, line] = this.faces[k];
    image.setTexture(icon).setScale(scale);
    this.names[k].setText(name);
    tier.setText(label(u, tiers));
    line.setText(effect);
  }

  /** The Banishes left; the button asks for a card while armed, dimmed when none is left. */
  private counted() {
    const { night } = this.scene.get("night") as NightScene;
    this.count.setText(String(night.banishes));
    this.button.setText(this.armed ? "Tap a card" : "B: Banish");
    this.button.setColor(night.banishes > 0 ? "#fde68a" : "#6d84a8");
  }

  /** A tap on the button arms a Banish for the next card tapped, or a second tap disarms it. */
  private arm() {
    this.armed = !this.armed && (this.scene.get("night") as NightScene).night.banishes > 0;
    this.counted();
  }

  /** Banishes card k, the chosen one by default, and deals its fresh one in place; a refused card shakes, and an armed
   * Banish stays armed, so the next tap never takes it by surprise. */
  private banish(k = this.chosen) {
    const { night } = this.scene.get("night") as NightScene;
    if (banish(night, k)) {
      this.armed = false;
      play("choose");
      this.deal(k, night.tiers);
    } else if (!this.tweens.isTweening(this.cards[k])) {
      const card = this.cards[k]; // one shake at a time, or a second starts off centre and leaves it there
      this.shakes[k] = this.tweens.add({
        targets: card,
        x: card.x + NUDGE,
        duration: 40,
        yoyo: true,
        repeat: 2,
      });
    }
    this.choose(k);
  }

  private take(k: number) {
    const scene = this.scene.get("night") as NightScene;
    if (scene.night.offer.length === 0) return; // taken already this frame
    const [icon] = CARDS[scene.night.offer[k]];
    pick(scene.night, k);
    play("take");
    scene.joy(icon);
    this.scene.resume("night");
    this.scene.stop();
  }
}
