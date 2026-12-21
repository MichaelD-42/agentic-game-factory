import { t } from "../lang";
import type Phaser from "phaser";
import { plateBottom } from "./hud";
import type { Juice } from "./juice";
import type { Night } from "./night";
import { STYLE } from "./sleepy";
import { play } from "./sound";
import { MARKS, Streak } from "./streak";

const SHOWN = 10; // smiles before the counter shows
const POP = 0.35; // s the counter swells on a mark
const UNDER = 4; // px under the HUD's strip

/** Shows the chain under the HUD, bursts on its marks and plays the crumbs' rising notes. */
export class Chain {
  readonly streak = new Streak();
  readonly text: Phaser.GameObjects.Text; // read by tests
  private readonly scene: Phaser.Scene;
  private readonly juice: Juice;
  private shown = 0;
  private crumbs = 0;
  private swell = 0; // s left of a mark's swell

  constructor(scene: Phaser.Scene, juice: Juice) {
    this.scene = scene;
    this.juice = juice;
    this.text = scene.add
      .text(0, 0, "", { ...STYLE, backgroundColor: "#0b1118", padding: { x: 3, y: 2 } })
      .setOrigin(0.5, 0)
      .setScrollFactor(0)
      .setDepth(1e5)
      .setAlpha(0);
    const hide = () => void this.text.setAlpha(0); // or it shows through the cards
    scene.events.on("pause", hide);
    scene.events.once("shutdown", () => scene.events.off("pause", hide));
  }

  draw(n: Night, x: number, y: number, dt: number) {
    const { streak, text, crumbs } = this;
    const mark = streak.step(n, dt);
    if (n.crumbs > crumbs) play("crumb", streak.note);
    this.crumbs = n.crumbs;
    if (mark > 0) this.burst(mark, x, y);
    this.swell = Math.max(0, this.swell - dt);
    const on = streak.count >= SHOWN;
    text.setAlpha(on ? 1 : Math.max(0, text.alpha - dt * 2)).setScale(this.swell > POP / 2 ? 2 : 1);
    const { width } = this.scene.scale;
    text.setPosition(Math.round(width / 2), plateBottom(width) + UNDER);
    if (!on || streak.count === this.shown) return;
    this.shown = streak.count;
    text.setText(t("{0} smiles", streak.count)).setColor(streak.count >= MARKS[0] ? "#fde68a" : "#f9a8d4");
  }

  /** The bigger the chain, the more glitter. */
  private burst(mark: number, x: number, y: number) {
    this.swell = POP;
    const size = MARKS.indexOf(mark);
    play("chain", size);
    this.juice.burst(x, y, 40 + 30 * size);
    this.juice.shake(0.15, 2 + size);
  }
}
