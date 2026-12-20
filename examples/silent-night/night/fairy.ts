import Phaser from "phaser";
import { TREES } from "./woods";

const PASSES = 130; // px from him a tree's fairy lights come on
const LIT = 48; // trees lit at once
const BLINK = 2; // blinks a second
const STRINGS = new Map(
  TREES.flatMap((key) => {
    const size = key.slice(0, key.lastIndexOf("-"));
    const string = [`bulbs-${size}-0`, `bulbs-${size}-1`];
    return [key, `${key}~1`, `${key}~2`].map((frame): [string, string[]] => [frame, string]);
  }),
);

/** Fairy lights on the trees the Wichtel passes. */
export class Fairy {
  readonly bulbs: Phaser.GameObjects.Image[] = []; // read by tests
  private lit = 0;

  constructor(scene: Phaser.Scene) {
    for (let k = 0; k < LIT; k++)
      this.bulbs.push(scene.add.image(0, 0, "bulbs-fir-0").setOrigin(0.5, 1).setVisible(false));
  }

  /** Lights `tree` if he at (wx, wy) is near it; as see-through as the tree is. */
  hang(tree: Phaser.GameObjects.Image, wx: number, wy: number, time: number) {
    if (this.lit === LIT || !tree.visible || Math.hypot(tree.x - wx, tree.y - wy) > PASSES) return;
    const string = STRINGS.get(tree.texture.key);
    if (!string) return;
    this.bulbs[this.lit++]
      .setVisible(true)
      .setTexture(string[Math.floor(time * BLINK + tree.x / 7) & 1])
      .setPosition(tree.x, tree.y)
      .setDepth(tree.depth + 0.1)
      .setAlpha(tree.alpha);
  }

  /** The rest go dark, and the count starts again. */
  done() {
    for (let k = this.lit; k < LIT; k++) this.bulbs[k].setVisible(false);
    this.lit = 0;
  }
}
