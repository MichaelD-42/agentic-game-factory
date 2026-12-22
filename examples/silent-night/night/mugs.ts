import Phaser from "phaser";
import type { Figure } from "./figure";
import type { Juice } from "./juice";
import type { Night } from "./night";
import { play } from "./sound";

const APART = 17; // px from mug to mug
const SHOWN = 1.6; // s the row stands over him after a mug is lost or won
const BLINK = 0.8; // s of it that mug flickers
const RATE = 12; // flickers a second
const OVER = 34; // px from his feet up to the row over him, clear of his cap

/** His cocoa as mugs: a row in the HUD's strip, and for a moment after each change another over his head, where he looks. */
export class Mugs {
  readonly row: Phaser.GameObjects.Container;
  readonly over: Phaser.GameObjects.Container; // read by tests
  readonly width: number; // px
  private left = 0; // s the row over him still shows
  private changed = -1; // the mug lost or won last
  private cocoa: number;

  constructor({ add }: Phaser.Scene, mugs: number) {
    this.cocoa = mugs;
    this.width = mugs * APART - 1;
    const row = (x: number) =>
      add.container(
        0,
        0,
        Array.from({ length: mugs }, (_, i) => add.image(x + i * APART, 0, "mug-big").setOrigin(0)),
      );
    this.row = row(0);
    this.over = row(-this.width / 2)
      .setDepth(1e5 - 1)
      .setVisible(false);
  }

  show(cocoa: number) {
    if (cocoa === this.cocoa) return;
    this.changed = cocoa < this.cocoa ? cocoa : cocoa - 1;
    this.cocoa = cocoa;
    this.left = SHOWN;
    this.fill(false);
  }

  draw({ x, y }: { x: number; y: number }, dt: number) {
    this.over.setVisible(this.left > 0);
    if (this.left <= 0) return;
    this.left -= dt;
    const since = SHOWN - this.left;
    this.over
      .setPosition(Math.round(x), Math.round(y - OVER - 15))
      .setAlpha(Phaser.Math.Clamp(this.left / 0.3, 0, 1));
    this.fill(since < BLINK && Math.floor(since * RATE) % 2 === 0);
  }

  /** Every mug full or empty; `other`: the one just changed as it was before. */
  private fill(other: boolean) {
    for (let i = 0; i < this.row.length; i++) {
      const full = i < this.cocoa !== (other && i === this.changed);
      const key = full ? "mug-big" : "mug-big-empty";
      (this.row.list[i] as Phaser.GameObjects.Image).setTexture(key);
      (this.over.list[i] as Phaser.GameObjects.Image).setTexture(key);
    }
  }
}

/** Shows a frame's change from `before` mugs; more than one won at once is a cosy night waking him, which he shows too. */
export function perked(n: Night, before: number, hud: Pick<Mugs, "show">, juice: Juice, figure: Figure) {
  hud.show(n.cocoa);
  if (n.cocoa - before < 2) return;
  play("cocoa");
  juice.burst(n.wichtel.x, n.wichtel.y - 10, 24);
  figure.squash(0.75, 1.3); // stretched up, wide awake
}
