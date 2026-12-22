import { t } from "../lang";
import Phaser from "phaser";
import { fit } from "../night/faces";
import { FAINT, INK, NOTES, RED_INK, paper } from "../night/paper";
import { STYLE } from "../night/sleepy";
import { THUMB } from "../night/toggles";
import { Jar } from "./jar";
import { Tabs } from "./tabs";
import { PERKS, SHOP, WORKSHOP, price, type Perk, type Perks } from "./perks";

export const KEYS = Object.keys(PERKS) as Perk[];
export const SHELVES: [string, readonly Perk[]][] = [
  ["Perks", ["cocoa", "magnet", "boots", "cards", "banish"]],
  ["Workshop", WORKSHOP],
];
const W = 72; // px: a perk card, 9 characters
const H = 50;
const GAP = 8;
const TOP = 139; // px below the title's centre: the cards' top edge, under the shelves' names, where the view has no room for a thumb between
const NAMES = 34; // px the names' tap targets are tall there: their tabs and the air over and under them
const FRAME = 8; // px of the pinboard round the cards
const UNDER = 36; // px the card's line and the Buy button need under the cards
const POP = 90; // ms a bought card grows, and as long back
const FLASH = 300; // ms its candle-yellow flash fades
const SPENT = 5; // crumbs that fly from the counter to a bought card
const FLY = 250; // ms each one flies, 50 ms after the one before
const NUDGE = 3; // px a refused card shakes to each side

/** The hut's shelves under the yard, one shown at a time, their cards a wish list's notes: each card's icon, name, tier and price; a buy pops
 * its card, a refusal shakes it. */
export class Shop {
  lift = 0; // px the yard moves up where the view is too low for all of it
  bottom = 0; // px below the title's centre: where the cards of the shelf shown end
  perRow = 1; // cards side by side on the shelf shown
  shelf = 0; // the shelf shown, read by tests
  readonly tabs: Phaser.GameObjects.Text[]; // each shelf's name, read by tests
  private readonly signs: Tabs;
  readonly jar: Jar; // read by tests
  readonly cards: Phaser.GameObjects.Container[] = []; // each perk's card, which pops or shakes, read by tests
  readonly flashes: Phaser.GameObjects.Rectangle[] = []; // each card's candle-yellow flash, read by tests
  readonly spent: Phaser.GameObjects.Image[]; // the crumbs a buy sends from the counter, read by tests
  readonly frames: Phaser.GameObjects.Rectangle[] = []; // each card's frame, for the choice and a tap
  private readonly lines: [Phaser.GameObjects.Text, Phaser.GameObjects.Text][] = []; // each perk's tier and price
  private readonly scene: Phaser.Scene;
  private readonly count: Phaser.GameObjects.Text; // the crumbs kept, where a buy's crumbs fly from
  private readonly rest: [number, number][] = KEYS.map(() => [0, 0]); // each card's middle at rest

  /** `turn`: what a tap on a shelf's name does. */
  constructor(
    scene: Phaser.Scene,
    yard: Phaser.GameObjects.Container,
    count: Phaser.GameObjects.Text,
    turn: (shelf: number) => void,
  ) {
    this.scene = scene;
    this.count = count;
    this.signs = new Tabs(
      scene,
      yard,
      [
        ["Perks", "mug"],
        ["Workshop", "gift"],
      ],
      turn,
    );
    this.tabs = this.signs.names;
    this.jar = new Jar(scene, yard);
    KEYS.forEach((k) => yard.add(this.card(k)));
    this.spent = Array.from({ length: SPENT }, (_, k) =>
      scene.add.image(0, 0, `crumb-${k}`).setVisible(false),
    );
    yard.add(this.spent);
  }

  /** The keys of the shelf shown, in order. */
  get keys() {
    return SHELVES[this.shelf][1];
  }

  /** Shows shelf s alone, its cards in one row where they fit the view's `width`, else in two, as far down as a thumb needs to
   * hit the names above them, where the view is tall enough. */
  place(s: number) {
    const { width, height, zoom } = this.scene.scale;
    this.shelf = s;
    const keys = this.keys;
    this.perRow = keys.length * (W + GAP) - GAP <= width ? keys.length : Math.ceil(keys.length / 2);
    const rows = Math.ceil(keys.length / this.perRow) * (H + GAP) - GAP;
    const left = Math.round(height * 0.75 - TOP - rows - UNDER); // px: the title's centre is a quarter down
    const spare = Math.max(0, left);
    this.lift = Math.max(0, -left);
    const names = Math.round(Phaser.Math.Clamp(THUMB / zoom, NAMES, NAMES + spare));
    const top = TOP + names - NAMES;
    KEYS.forEach((k, i) => {
      const at = keys.indexOf(k);
      this.cards[i].setVisible(at >= 0);
      if (at < 0) return;
      const row = Math.floor(at / this.perRow);
      const inRow = Math.min(this.perRow, keys.length - row * this.perRow);
      this.rest[i] = [(at - row * this.perRow - (inRow - 1) / 2) * (W + GAP), top + H / 2 + row * (H + GAP)];
      this.settle(i);
    });
    const wide = Math.min(width - 2, this.perRow * (W + GAP) - GAP + 2 * FRAME);
    this.signs.place(top - FRAME, [2 * Math.floor(wide / 2), rows + 2 * FRAME], s, [names, FRAME - 1]);
    this.bottom = top + rows + FRAME + 2;
  }

  /** The choice a row up or down from `chosen`: over the top row is the door, the choice after the last card. */
  down(chosen: number, by: number) {
    const door = this.keys.length;
    if (chosen === door) return by > 0 ? 0 : door;
    const next = chosen + by * this.perRow;
    if (next < 0) return door;
    const row = Math.floor(next / this.perRow) * this.perRow;
    return row < door ? Math.min(next, door - 1) : chosen;
  }

  /** Perk k's card, around its middle so it pops in place. */
  private card(k: Perk) {
    const { add } = this.scene;
    const [icon, name] = SHOP[k];
    const top = -H / 2;
    const frame = add.rectangle(0, top, W, H).setOrigin(0.5, 0);
    const flash = add.rectangle(0, top, W, H, 0xfde68a).setOrigin(0.5, 0).setAlpha(0);
    const tier = add
      .text(0, top + 32, "", {
        ...STYLE,
        color: RED_INK,
        wordWrap: { width: W - 2, useAdvancedWrap: true },
      }) // "In the pool" takes two lines
      .setOrigin(0.5, 0);
    const cost = add.text(0, top + 41, "", STYLE).setOrigin(0.5, 0);
    const card = add.container(0, 0, [
      paper(this.scene, W, H, NOTES[KEYS.indexOf(k) % NOTES.length]).setY(top),
      frame,
      fit(add.image(0, top + 11, icon), icon, 20),
      add.text(0, top + 23, t(name), { ...STYLE, color: INK }).setOrigin(0.5, 0),
      tier,
      cost,
      flash,
    ]);
    this.cards.push(card);
    this.flashes.push(flash);
    this.frames.push(frame);
    this.lines.push([tier, cost]);
    return card;
  }

  /** Each perk's tier and price, dimmed when out of reach; a Workshop unlock its price, then "In the pool". */
  show(crumbs: number, perks: Perks) {
    KEYS.forEach((k, i) => {
      const [tier, cost] = this.lines[i];
      const next = price(perks, k);
      const unlock = (WORKSHOP as readonly Perk[]).includes(k);
      tier.setText(
        unlock ? (next === undefined ? t("In the pool") : "") : t("Lv {0}/{1}", perks[k], PERKS[k].length),
      );
      if (unlock && next === undefined) cost.setText("");
      else
        cost
          .setText(next === undefined ? t("Max") : String(next))
          .setColor(next === undefined ? RED_INK : next <= crumbs ? INK : FAINT);
    });
    this.jar.show(crumbs);
    this.signs.call(SHELVES.map(([, keys]) => keys.some((k) => (price(perks, k) ?? Infinity) <= crumbs)));
  }

  /** A bought card pops and flashes candle yellow as crumbs fly to it from the counter. */
  paid(i: number) {
    const { tweens } = this.scene;
    const card = this.settle(i);
    tweens.add({ targets: card, scale: 1.15, duration: POP, yoyo: true, ease: "Quad.easeOut" });
    this.flashes[i].setAlpha(0.8);
    tweens.add({ targets: this.flashes[i], alpha: 0, duration: FLASH });
    tweens.killTweensOf(this.spent);
    this.spent.forEach((crumb, k) => {
      crumb
        .setVisible(false)
        .setPosition(this.jar.image.x + (k - (SPENT - 1) / 2) * 4, this.count.y + this.count.height);
      tweens.add({
        targets: crumb,
        x: card.x,
        y: card.y,
        delay: k * 50,
        duration: FLY,
        ease: "Quad.easeIn",
        onStart: () => crumb.setVisible(true),
        onComplete: () => crumb.setVisible(false),
      });
    });
  }

  /** A refused card shakes its head. */
  refused(i: number) {
    const card = this.settle(i);
    this.scene.tweens.add({ targets: card, x: card.x + NUDGE, duration: 40, yoyo: true, repeat: 2 });
  }

  /** Card i at rest, its last pop, flash or shake cut short. */
  private settle(i: number) {
    this.scene.tweens.killTweensOf([this.cards[i], this.flashes[i]]);
    this.flashes[i].setAlpha(0);
    return this.cards[i].setScale(1).setPosition(...this.rest[i]);
  }
}
