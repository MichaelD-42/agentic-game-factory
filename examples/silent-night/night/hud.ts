import Phaser from "phaser";
import { DELIVERIES } from "./chimneys";
import { joyFor } from "./gifts";
import { painted } from "./looks";
import { board, carve } from "./board";
import type { Night } from "./night";
import { Drowsy } from "./drowsy";
import { Mugs } from "./mugs";
import { STYLE } from "./sleepy";

const JOY = 5; // px the joy bar is high, along the view's whole top edge
const ROW = 20; // px high
const ONE = 480; // px: from this width on the strip is one row; on a narrower view it is two, under the icons
const TOP = JOY + 2; // px: its top edge
const UNDER = 32; // px: its top edge under the icons
const GAP = 8; // px between two counts
const THIN = 0.45; // its alpha while the boss stands behind it
const CRUMBS = 43; // px: the crumb, and four digits
const CLOCK = 40; // px: "12:34"
const HOUSES = 39; // px: the house, and "1/4"
const COUNTS = CRUMBS + CLOCK + HOUSES + 2 * GAP;

/** px: the strip's bottom edge on a view `width` px wide. */
export const plateBottom = (width: number) => (width < ONE ? UNDER + 2 * ROW : TOP + ROW);

/** Whole seconds as m:ss. */
export const minutes = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

/** Hangs `sign` `over` px above the foot at (x, foot) of what it tells of, or under the strip where it would slide behind that; `top` is the
 * view's top edge. */
export function hang(sign: Phaser.GameObjects.Text, x: number, foot: number, over: number, top: number) {
  const under = plateBottom(sign.scene.scale.width) + sign.height + 2;
  sign.setPosition(x, foot > top ? Math.max(foot - over, Math.round(top) + under) : foot - over);
}

/** Top centre, where he looks: the mugs, the night's crumbs, its clock and the deliveries; the joy bar along the top edge. */
export class Hud {
  readonly mugs: Mugs; // read by tests
  readonly strip: Phaser.GameObjects.Container; // read by tests
  private readonly plate: Phaser.GameObjects.Image;
  private readonly counts: Phaser.GameObjects.Container;
  private readonly count: Phaser.GameObjects.Text;
  private readonly time: Phaser.GameObjects.Text;
  private readonly houses: Phaser.GameObjects.Text;
  private readonly bed: Phaser.GameObjects.Rectangle; // under the joy bar
  private readonly fill: Phaser.GameObjects.Rectangle;
  private readonly flare: Phaser.GameObjects.Rectangle; // over the joy bar as a level-up lands
  private width = 0; // the view's, as last laid out
  private shown = 0;
  private filled = 0;
  private second = -1;
  private delivered = -1;
  private readonly scene: Phaser.Scene;
  readonly drowsy: Drowsy; // read by tests

  /** `mugs`: cocoa at most. */
  constructor(scene: Phaser.Scene, mugs: number) {
    this.scene = scene;
    this.drowsy = new Drowsy(scene);
    const bar = (color: number) =>
      scene.add.rectangle(0, 0, 1, JOY, color).setOrigin(0).setScrollFactor(0).setDepth(1e5);
    this.bed = bar(0x232f45);
    this.fill = bar(0xf472b6);
    this.flare = bar(0xeef4f8).setAlpha(0);
    const text = (x: number, y: number) => scene.add.text(x, y, "", { ...STYLE, color: "#fde68a" });
    this.count = text(11, 6);
    this.time = text(CRUMBS + GAP + CLOCK / 2, 6).setOrigin(0.5, 0);
    this.houses = text(COUNTS - HOUSES + 16, 10).setOrigin(0, 0.5); // the pop grows right from the house
    this.counts = scene.add.container(0, 0, [
      scene.add.image(0, 7, "crumb").setOrigin(0),
      this.count,
      this.time,
      scene.add.image(COUNTS - HOUSES, 3, "badge-house").setOrigin(0),
      this.houses,
    ]);
    this.mugs = new Mugs(scene, mugs);
    this.plate = board(scene, COUNTS, ROW, "dark");
    this.strip = scene.add
      .container(0, 0, [this.plate, this.mugs.row, this.counts])
      .setScrollFactor(0, 0, true)
      .setDepth(1e5);
  }

  draw(n: Night, dt: number) {
    this.drowsy.draw(n, dt);
    this.layout(this.scene.scale.width);
    this.mugs.draw(n.wichtel, dt);
    this.strip.setAlpha(this.hides(n) ? THIN : 1);
    this.crumbs(n.crumbs);
    this.clock(n.clock);
    this.deliveries(n.chimney.delivered);
    this.joy(n.joy, joyFor(n.level));
  }

  /** Whether the boss stands behind the strip: then he shows through it. */
  private hides({ general: g, horde }: Night) {
    if (g.slot < 0 || !horde.grumpy(g.slot)) return false;
    const { scrollX, scrollY } = this.scene.cameras.main;
    const aside = Math.abs(horde.x[g.slot] - scrollX - this.strip.x);
    const { wide, tall } = painted(g.art); // his picture, far bigger than the body he bumps with
    const head = horde.y[g.slot] - tall - scrollY;
    return aside < (this.plate.width + wide) / 2 && head < this.strip.y + this.plate.height;
  }

  /** Puts the strip together again only when the view's width changes. */
  private layout(width: number) {
    if (width === this.width) return;
    this.width = width;
    this.filled = -1;
    this.bed.setSize(width, JOY);
    this.flare.setSize(width, JOY);
    const two = width < ONE;
    const wide = two ? Math.max(this.mugs.width, COUNTS) : this.mugs.width + GAP + COUNTS;
    carve(this.plate, wide + 10, two ? 2 * ROW : ROW, "dark");
    this.strip.setPosition(Math.round(width / 2), two ? UNDER : TOP);
    this.mugs.row.setPosition(Math.round(two ? -this.mugs.width / 2 : -wide / 2), 2);
    this.counts.setPosition(Math.round(two ? -COUNTS / 2 : wide / 2 - COUNTS), two ? ROW : 0);
  }

  /** The night clock as m:ss, rewritten only when the second changes. */
  private clock(seconds: number) {
    const second = Math.floor(seconds);
    if (second === this.second) return;
    this.second = second;
    this.time.setText(minutes(second));
  }

  /** The joy bar, resized only when its width in pixels changes. */
  joy(joy: number, need: number) {
    const width = Math.round((this.width * Math.min(joy, need)) / need);
    if (width === this.filled) return;
    this.filled = width;
    this.fill.setSize(width, JOY);
  }

  flash() {
    this.scene.tweens.add({ targets: this.flare, alpha: { from: 1, to: 0 }, duration: 500 });
  }

  /** The crumb count, rewritten only when it changes, so a frame builds no string. */
  private crumbs(crumbs: number) {
    if (crumbs === this.shown && this.count.text) return;
    this.shown = crumbs;
    this.count.setText(String(crumbs));
  }

  /** Deliveries as "1/4", rewritten only when one lands. */
  private deliveries(delivered: number) {
    if (delivered === this.delivered) return;
    if (delivered > 0)
      this.scene.tweens.add({
        targets: this.houses,
        scale: { from: 1.6, to: 1 },
        duration: 300,
        ease: "Back.easeOut",
      });
    this.delivered = delivered;
    this.houses.setText(`${delivered}/${DELIVERIES}`);
  }

  show(cocoa: number) {
    this.mugs.show(cocoa);
  }
}
