import type Phaser from "phaser";
import { SLOTS } from "../home/dress";

/** The child's own snowman, its parts one over the other. */
export class Mannequin {
  readonly layers: Phaser.GameObjects.Image[]; // body, arms, scarf, nose, hat; read by tests
  private arms = ["", ""];

  constructor(scene: Phaser.Scene, wears: readonly number[]) {
    this.layers = Array.from({ length: 5 }, () => scene.add.image(0, 0, "mine-body").setOrigin(0.5, 1));
    this.pick(wears);
  }

  /** `wears`: the part he has at each of SLOTS. */
  pick(wears: readonly number[]) {
    const [hat, nose, scarf, arms] = SLOTS.map(({ slot }, i) => `mine-${slot}-${wears[i]}`);
    [arms, scarf, nose, hat].forEach((key, k) => this.layers[k + 1].setTexture(key));
    this.arms = [arms, `${arms}~1`];
  }

  /** His foot at (x, y); `up`: his right arm is up. */
  place(x: number, y: number, depth: number, up: boolean) {
    this.layers[1].setTexture(this.arms[Number(up)]);
    for (let k = 0; k < this.layers.length; k++) this.layers[k].setPosition(x, y).setDepth(depth + k * 0.01);
  }

  show(on: boolean) {
    for (const layer of this.layers) layer.setVisible(on);
  }

  scale(by: number) {
    for (const layer of this.layers) layer.setScale(by);
  }
}
