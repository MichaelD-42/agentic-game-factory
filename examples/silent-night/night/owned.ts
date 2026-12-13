import Phaser from "phaser";
import { SHOP, WORKSHOP, type Perk, type Perks } from "../home/perks";

const OVER = 30; // px above his feet the perks owned show, over his hat
const GAP = 12; // px from one perk's icon to the next
const HOLD = 1500; // ms the perks owned and the pull ring show before they fade
const FADE = 1000;

/** At the start of a night after a buy, the perks owned float over his head and the magnet's pull rings him, then both fade. */
export class Owned {
  readonly perks: Perk[]; // the perks shown, none on a night without a buy before it, read by tests
  readonly ring: Phaser.GameObjects.Arc; // the magnet's pull, read by tests
  private readonly badges: Phaser.GameObjects.Container;

  /** `pull`: px a crumb flies to him from. */
  constructor(scene: Phaser.Scene, perks: Perks, pull: number, bought: boolean) {
    // not the Workshop's unlocks: they work only once a level-up card is taken
    const unlock = (k: Perk) => (WORKSHOP as readonly Perk[]).includes(k);
    const owned = bought ? (Object.keys(perks) as Perk[]).filter((k) => perks[k] > 0 && !unlock(k)) : [];
    this.perks = owned;
    this.badges = scene.add
      .container(
        0,
        0,
        owned.map((k, i) => scene.add.image((i - (owned.length - 1) / 2) * GAP, 0, SHOP[k][0])),
      )
      .setDepth(1e5 - 5)
      .setVisible(owned.length > 0);
    this.ring = scene.add
      .circle(0, 0, pull)
      .setStrokeStyle(1, 0xfde68a, 0.8)
      .setDepth(-1e6 + 1) // on the snow, under everyone
      .setVisible(owned.includes("magnet"));
    if (owned.length === 0) return;
    scene.tweens.add({
      targets: [this.badges, this.ring],
      alpha: 0,
      delay: HOLD,
      duration: FADE,
      onComplete: () => {
        this.badges.setVisible(false);
        this.ring.setVisible(false);
      },
    });
  }

  /** Keeps them on him, at his feet x, y. */
  draw(x: number, y: number) {
    if (this.badges.visible) this.badges.setPosition(x, y - OVER);
    if (this.ring.visible) this.ring.setPosition(x, y);
  }
}
