import type Phaser from "phaser";
import { t } from "../lang";
import { felt } from "../night/felt";
import { STYLE } from "../night/sleepy";
import { reachOut } from "../night/toggles";

const TALL = 21; // px: a tab over the pinboard's edge
const TUCK = 5; // px of it behind the board, more than it hops
const ICON = 22; // px of it left of its name
const EDGE = 9; // px between its words and its ends
const APART = 4; // px between the two
const HOP = 3; // px the closed tab hops when something on its shelf can be bought
const EVERY = 2600; // ms between two hops

type Tab = {
  name: Phaser.GameObjects.Text;
  all: Phaser.GameObjects.Container;
  plate: Phaser.GameObjects.Image;
  wide: number;
};

/** The green pinboard the notes hang on and a folder tab over it for each shelf: the open one is part of the board, the closed one stands
 * red behind it, and hops while the crumbs reach for something on it. */
export class Tabs {
  readonly names: Phaser.GameObjects.Text[];
  private readonly tabs: Tab[];
  private readonly yard: Phaser.GameObjects.Container;
  private readonly back: Phaser.GameObjects.Image; // the pinboard
  private open = 0;
  private lure = [false, false]; // by shelf: something on it can be bought

  constructor(
    scene: Phaser.Scene,
    yard: Phaser.GameObjects.Container,
    shelves: [name: string, icon: string][],
    turn: (shelf: number) => void,
  ) {
    this.yard = yard;
    this.back = scene.add.image(0, 0, "__DEFAULT").setOrigin(0.5, 0);
    yard.add(this.back);
    this.tabs = shelves.map(([key, picture], s) => {
      const name = scene.add
        .text(0, 0, t(key), STYLE)
        .setOrigin(0, 0.5)
        .on("pointerdown", () => turn(s));
      const wide = 2 * Math.round((name.width + ICON) / 2) + 2 * EDGE;
      name.setPosition(-wide / 2 + EDGE + ICON, 1);
      const plate = scene.add.image(0, -TALL / 2, "__DEFAULT").setOrigin(0.5, 0);
      const icon = scene.add.image(-wide / 2 + EDGE + ICON / 2 - 3, 1, picture);
      const all = scene.add.container(0, 0, [plate, icon, name]);
      yard.add(all);
      return { name, all, plate, wide };
    });
    this.names = this.tabs.map(({ name }) => name);
    const [a, b] = this.tabs;
    const left = -Math.round((a.wide + APART + b.wide) / 2);
    a.all.x = left + a.wide / 2;
    b.all.x = left + a.wide + APART + b.wide / 2;
    scene.time.addEvent({ delay: EVERY, loop: true, callback: () => this.hop(scene) });
  }

  /** The board `w` by `h` px, its top edge at `y`, shelf `open` shown; each tab a tap target `tall` px high that ends `under` px below that edge. */
  place(y: number, [w, h]: [number, number], open: number, [tall, under]: [number, number]) {
    this.open = open;
    const { scene } = this.back;
    this.back.setTexture(felt(scene, w, h, "green")).setPosition(0, y);
    this.tabs.forEach(({ name, all, plate, wide }, s) => {
      const shown = s === open;
      scene.tweens.killTweensOf(all);
      all.y = y - TALL / 2 + 3;
      plate.setTexture(felt(scene, wide, shown ? TALL : TALL + TUCK, shown ? "green" : "red", true));
      if (shown) this.yard.moveAbove<Phaser.GameObjects.GameObject>(all, this.back);
      else this.yard.moveBelow<Phaser.GameObjects.GameObject>(all, this.back);
      reachOut(name.setColor(shown ? "#fde68a" : "#ffffff"), tall);
      const area = name.input!.hitArea as Phaser.Geom.Rectangle;
      area.setPosition(-ICON - EDGE, y + under - tall - (all.y + name.y - name.height / 2)); // the whole tab takes the tap
      area.width = wide;
    });
  }

  /** `lure`: by shelf, whether something on it can be bought. */
  call(lure: boolean[]) {
    this.lure = lure;
  }

  private hop(scene: Phaser.Scene) {
    this.tabs.forEach(({ all }, s) => {
      if (s === this.open || !this.lure[s] || scene.tweens.isTweening(all)) return;
      scene.tweens.add({
        targets: all,
        y: all.y - HOP,
        duration: 110,
        yoyo: true,
        repeat: 1,
        ease: "Quad.easeOut",
      });
    });
  }
}
