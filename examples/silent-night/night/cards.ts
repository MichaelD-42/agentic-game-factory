import Phaser from "phaser";
import { EVOLUTIONS, TOP, isEvolution, isGift, type Evolution, type Tiers, type Upgrade } from "./gifts";
import { pick } from "./night";
import type { NightScene } from "./scene";
import { music } from "./music";
import { play, sound } from "./sound";

const W = 104; // px: a card, 12 characters with a margin; four fit the 480 px view
const H = 120;
const GAP = 8;
const LIFT = 4; // px the chosen card rises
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

/** The arrows or WASD step through a row or list of choices, up and down by `turn` where one is given, Enter or Space takes;
 * each key event once, as Phaser 4.2.1 runs a frame's key events again with each new one. */
export function pickKeys(
  scene: Phaser.Scene,
  step: (by: number) => void,
  take: () => void,
  turn: (by: number) => void = step,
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
  });
}

/** Over the paused night: the open offer as cards; left and right choose, Enter or Space takes, a tap takes that card. */
export class CardsScene extends Phaser.Scene {
  private chosen = 0;
  private top = 0; // px: the card row's top edge
  private cards: Phaser.GameObjects.Container[] = [];
  private frames: Phaser.GameObjects.Rectangle[] = [];

  constructor() {
    super("cards");
  }

  create() {
    const scene = this.scene.get("night") as NightScene;
    const { offer, tiers } = scene.night;
    music(sound.mood); // the choice is a breather
    this.chosen = 0;
    this.cards = [];
    this.frames = [];
    const dim = this.add.rectangle(0, 0, 1, 1, 0x0b1118, 0.8).setOrigin(0);
    const title = this.add.text(0, 0, "Joy! Pick one", { ...STYLE, color: "#fde68a" }).setOrigin(0.5, 0);
    const hint = this.add
      .text(0, 0, "Arrows + Enter, or tap a card", { ...STYLE, color: "#6d84a8" })
      .setOrigin(0.5, 0);
    offer.forEach((u, k) => {
      const [icon, scale, name, effect] = CARDS[u];
      const tier = label(u, tiers);
      const frame = this.add.rectangle(0, 0, W, H, 0x232f45).setOrigin(0.5, 0).setStrokeStyle(1, 0x6d84a8);
      const wrap = { width: W - 2 }; // 12 characters of 8 px fit on a line
      this.frames.push(frame);
      this.cards.push(
        this.add.container(0, 0, [
          frame,
          this.add.image(0, 26, icon).setScale(scale),
          this.add.text(0, 60, name, { ...STYLE, color: "#eef4f8", wordWrap: wrap }).setOrigin(0.5, 1), // a two-line name grows up, clear of its tier
          this.add.text(0, 64, tier, { ...STYLE, color: "#f472b6" }).setOrigin(0.5, 0),
          this.add.text(0, 80, effect, { ...STYLE, color: "#a9bcd6", wordWrap: wrap }).setOrigin(0.5, 0),
        ]),
      );
      frame.setInteractive().on("pointerover", () => this.choose(k));
      frame.on("pointerdown", () => this.take(k));
    });
    const layout = () => {
      const { width, height } = this.scale;
      dim.setSize(width, height);
      this.top = Math.round(height / 2 - H / 2);
      title.setPosition(Math.round(width / 2), this.top - 20);
      hint.setPosition(Math.round(width / 2), this.top + H + 12);
      this.cards.forEach(
        (card, k) => (card.x = Math.round(width / 2 + (k - (this.cards.length - 1) / 2) * (W + GAP))),
      );
      this.choose(this.chosen);
    };
    layout();
    this.scale.on("resize", layout);
    this.events.once("shutdown", () => this.scale.off("resize", layout));
    this.input.enabled = false;
    for (const shown of [dim, title, hint, ...this.cards]) {
      this.tweens.add({ targets: shown, alpha: { from: 0, to: shown.alpha }, duration: FADE });
    }
    this.time.delayedCall(DEAF, () => {
      this.input.enabled = true;
      pickKeys(
        this,
        (by) => this.choose((this.chosen + by + this.cards.length) % this.cards.length),
        () => this.take(this.chosen),
      );
    });
  }

  private choose(k: number) {
    if (k !== this.chosen) play("choose");
    this.chosen = k;
    this.frames.forEach((frame, j) => frame.setStrokeStyle(1, j === k ? 0xfde68a : 0x6d84a8));
    this.cards.forEach((card, j) => (card.y = this.top - (j === k ? LIFT : 0)));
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
