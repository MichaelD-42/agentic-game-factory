import { t } from "../lang";
import Phaser from "phaser";
import { GAP, H, form, lay, type Parts } from "./cardform";
import { CARDS, fit, hint, label } from "./faces";
import { banish, isEvolution, type Tiers } from "./gifts";
import { pick } from "./night";
import { INK, RED_INK } from "./paper";
import type { NightScene } from "./scene";
import { music } from "./music";
import { bakeRays } from "./rays";
import { play, sound } from "./sound";
import { reachOut } from "./toggles";

const ICON = 46; // px its picture may be tall
const LIFT = 4; // px the chosen card rises
const NUDGE = 3; // px a refused card shakes to each side, as the hut's
const FADE = 150; // ms the cards fade in over the night
const DEAF = 300; // ms the cards ignore input, so a key or tap meant for the night can't pick blind
const FLIP = 90; // ms each half of a card's turn takes
const STAGGER = 60; // ms between two cards' turns
const SPIN = 14000; // ms the rays behind an evolution take round
const STYLE = { fontFamily: '"Press Start 2P"', fontSize: "8px", align: "center", lineSpacing: 2 };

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
  private hint!: Phaser.GameObjects.Text; // "Arrows + Enter", hidden while a Banish is armed
  private armed = false; // the button was tapped: the next card tapped is banished, not taken
  private chosen = 0;
  private perRow = 1; // cards side by side: all, or fewer where the view is narrower
  private tops: number[] = []; // px: each card's top edge
  private cards: Phaser.GameObjects.Container[] = [];
  private shakes: Phaser.Tweens.Tween[] = []; // each refused card's last shake, by card
  private frames: Phaser.GameObjects.Rectangle[] = [];
  private parts: Parts[] = [];
  private form = form(1, 1, 1); // the cards' size, and whether they are rows, as on a phone
  rays: Phaser.GameObjects.Image[] = []; // behind an evolution's card, read by tests

  constructor() {
    super("cards");
  }

  create() {
    const scene = this.scene.get("night") as NightScene;
    const { offer, tiers } = scene.night;
    music(sound.mood, 0, false, sound.night); // the choice is a breather
    this.chosen = 0;
    this.cards = [];
    this.shakes = [];
    this.frames = [];
    this.names = [];
    [this.parts, this.rays] = [[], []];
    this.form = form(this.scale.width, this.scale.height, this.scale.zoom);
    this.armed = false;
    const dim = this.add.rectangle(0, 0, 1, 1, 0x0b1118, 0.8).setOrigin(0);
    const title = this.add.text(0, 0, t("Joy! Pick one"), { ...STYLE, color: "#fde68a" }).setOrigin(0.5, 0);
    const hint = (this.hint = this.add
      .text(0, 0, t("Arrows + Enter, or tap a card"), { ...STYLE, color: "#6d84a8" })
      .setOrigin(0.5, 0));
    const badge = this.add.image(0, 0, "banish").setOrigin(1, 0.5);
    this.count = this.add.text(0, 0, "", { ...STYLE, color: "#eef4f8" }).setOrigin(1, 0);
    this.button = this.add
      .text(0, 0, t("B: Banish"), { ...STYLE, backgroundColor: "#3f2818", padding: { x: 4, y: 4 } }) // room for a thumb
      .setOrigin(0.5, 0);
    reachOut(this.button).on("pointerdown", () => this.arm());
    offer.forEach((_, k) => this.card(k, tiers));
    this.counted();
    const layout = () => {
      const { width, height } = this.scale;
      dim.setSize(width, height);
      const [top, tall] = this.place(width, height);
      title.setPosition(Math.round(width / 2), top - 20);
      hint.setPosition(Math.round(width / 2), top + tall + 12);
      this.button.setPosition(Math.round(width / 2), top + tall + 24);
      const wide = Math.min(Math.max(this.perRow, 3) * (this.form.w + GAP) - GAP, width - 2 * GAP); // clear of the title with one card
      const right = Math.round((width + wide) / 2);
      this.count.setPosition(right, top - 20);
      badge.setPosition(right - this.count.width - 2, top - 16);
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
        (by) => this.choose((this.chosen + by * this.perRow + this.cards.length) % this.cards.length),
        { KeyB: () => this.banish() },
      );
    });
  }

  /** The cards side by side, in two rows where the view is too narrow or on a phone, or one above the other on an upright one; the top
   * edge and height of them all. */
  private place(width: number, height: number) {
    const { length } = this.cards;
    const { across, w, h } = (this.form = form(width, height, this.scale.zoom));
    if (across > 0) this.perRow = across;
    else this.perRow = length <= Math.floor((width + GAP) / (w + GAP)) ? length : Math.ceil(length / 2);
    const tall = Math.ceil(length / this.perRow) * (h + GAP) - GAP;
    const top = Math.round((height - tall) / 2);
    this.shakes.forEach((shake) => shake.stop()); // or it carries its card back to the old x
    this.cards.forEach((card, k) => {
      this.fold(k);
      const row = Math.floor(k / this.perRow);
      const inRow = Math.min(this.perRow, length - row * this.perRow);
      card.x = Math.round(width / 2 + ((k % this.perRow) - (inRow - 1) / 2) * (w + GAP));
      this.tops[k] = top + row * (h + GAP);
    });
    return [top, tall];
  }

  /** Card k, its face dealt from the offer; a hover chooses it, a tap takes it. */
  private card(k: number, tiers: Tiers) {
    const line = (color: string) => this.add.text(0, 0, "", { ...STYLE, color });
    bakeRays(this, H);
    const parts: Parts = {
      rays: this.add.image(0, 0, "rays").setBlendMode(Phaser.BlendModes.ADD),
      paper: this.add.image(0, 0, "card"),
      frame: this.add.rectangle(0, 0, 1, 1),
      name: line(INK),
      icon: this.add.image(0, 0, "card"),
      tier: line(RED_INK),
      effect: line(INK),
      pair: line("#7a2f6a"),
    };
    const { rays, frame, name } = parts;
    this.tweens.add({ targets: rays, angle: 360, duration: SPIN, repeat: -1 });
    this.rays.push(rays);
    this.frames.push(frame);
    this.names.push(name);
    this.parts.push(parts);
    this.cards.push(this.add.container(0, 0, Object.values(parts)));
    this.deal(k, tiers);
    this.flip(k, FLIP + k * STAGGER);
    frame.setInteractive().on("pointerover", () => this.choose(k));
    frame.on("pointerdown", () => (this.armed ? this.banish(k) : this.take(k)));
  }

  /** Card k turns over: its back for the first half, then its face. */
  private flip(k: number, wait = 0) {
    const { w, h } = this.form;
    const back = this.add.rectangle(0, 0, w, h, 0x8a3444).setOrigin(0.5, 0).setStrokeStyle(1, 0xfde68a);
    const trim = this.add
      .rectangle(0, 5, w - 10, h - 10)
      .setOrigin(0.5, 0)
      .setStrokeStyle(1, 0xf59e42);
    const star = this.add.image(0, h / 2, "xmas-star").setScale(4);
    const card = this.cards[k].add([back, trim, star]);
    this.tweens.add({
      targets: card,
      scaleX: 0,
      delay: wait,
      duration: FLIP,
      onComplete: () => {
        back.destroy();
        trim.destroy();
        star.destroy();
        this.tweens.add({ targets: card, scaleX: 1, duration: FLIP, ease: "Back.easeOut" });
      },
    });
  }

  private choose(k: number) {
    if (k !== this.chosen) play("choose");
    this.chosen = k;
    this.cards.forEach((card, j) => (card.y = this.tops[j] - (j === k ? LIFT : 0)));
    this.counted();
  }

  /** Card k shows the offer's upgrade k. */
  private deal(k: number, tiers: Tiers) {
    const { night } = this.scene.get("night") as NightScene;
    const u = night.offer[k];
    const [icon, name, effect] = CARDS[u];
    const { icon: image, name: title, tier, effect: line, pair } = this.parts[k];
    this.rays[k].setVisible(isEvolution(u));
    fit(image, icon, ICON, this.form.across > 0 ? ICON : undefined); // a phone's card has a narrow column for it
    title.setText(t(name));
    tier.setText(label(u, tiers));
    line.setText(t(effect));
    pair.setText(hint(u, night));
    this.fold(k);
  }

  /** Card k laid out, an evolution's on lilac paper; its frame stays free to mark the chosen one. */
  private fold(k: number) {
    const { night } = this.scene.get("night") as NightScene;
    lay(this.parts[k], this.form, isEvolution(night.offer[k]) ? "star" : "parchment");
  }

  /** The Banishes left; the button asks for a card while armed, dimmed when none is left. */
  private counted() {
    const { night } = this.scene.get("night") as NightScene;
    this.count.setText(String(night.banishes));
    const { armed, chosen } = this;
    this.button.setText(t(armed ? "Tap one to banish" : "B: Banish"));
    this.hint.setVisible(!armed);
    this.frames.forEach((frame, j) =>
      frame.setStrokeStyle(armed || j === chosen ? 2 : 0, armed ? 0xff5a4a : 0xfde68a),
    ); // red while the next tap throws a card away
    reachOut(this.button).setColor(night.banishes > 0 ? "#fde68a" : "#6d84a8");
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
      this.cards[k].setScale(0, 1); // the fresh one turns up in its place
      this.tweens.add({ targets: this.cards[k], scaleX: 1, duration: 2 * FLIP, ease: "Back.easeOut" });
    } else if (!(this.shakes[k] as Phaser.Tweens.Tween | undefined)?.isPlaying()) {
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
    const u = scene.night.offer[k];
    pick(scene.night, k);
    play(isEvolution(u) ? "evolve" : "take");
    scene.joy(CARDS[u][0], isEvolution(u));
    this.scene.resume("night");
    this.scene.stop();
  }
}
