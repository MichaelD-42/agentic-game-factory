import Phaser from "phaser";
import { kindOf } from "./scenery";

const YOUNG = 3; // to a mother
const APART = 8; // px between two of them in their row
const LOST = 120; // px off their mother they are set beside her: she wrapped round the woods
/** By a mother's kind: her young's picture, how fast they hurry (px/s) and how high they hop. */
const KINDS: Record<string, { key: string; pace: number; hop: number }> = {
  hare: { key: "leveret", pace: 85, hop: 5 },
  penguin: { key: "chick", pace: 16, hop: 1 },
};
type Mother = {
  image: Phaser.GameObjects.Image;
  young: Phaser.GameObjects.Image[];
  kind: (typeof KINDS)[string];
};

/** Three little ones in a row behind every other hare and penguin, hurrying after her. Looks only. */
export class Families {
  readonly mothers: Mother[] = []; // read by tests
  private last = 0;

  constructor(scene: Phaser.Scene, props: readonly Phaser.GameObjects.Image[]) {
    let alone = true;
    for (const image of props) {
      const kind = KINDS[kindOf(image.texture.key)] as Mother["kind"] | undefined;
      if (!kind || (alone = !alone)) continue;
      const young = Array.from({ length: YOUNG }, () =>
        scene.add.image(0, 0, kind.key).setOrigin(0.5, 1).setVisible(false),
      );
      this.mothers.push({ image, young, kind });
    }
  }

  /** After the props are placed; `top`: the view's top edge. */
  draw(top: number, time: number) {
    const dt = Math.min(0.1, time - this.last);
    this.last = time;
    for (const mother of this.mothers) for (let k = 0; k < YOUNG; k++) this.follow(mother, k, top, time, dt);
  }

  private follow({ image, young, kind }: Mother, k: number, top: number, time: number, dt: number) {
    const child = young[k];
    if (!image.visible) {
      child.setVisible(false);
      return;
    }
    const behind = image.flipX ? 1 : -1;
    const x = image.x + behind * (image.width / 2 + 4 + k * APART);
    const y = image.y + 1 + (k % 2) * 3;
    const dx = x - child.x;
    const dy = y - child.y;
    const d = Math.hypot(dx, dy);
    const step = !child.visible || d > LOST ? 1 : Math.min(1, (kind.pace * dt) / (d || 1));
    child.x += dx * step;
    child.y += dy * step;
    const hurries = d > 2;
    const up = hurries
      ? Math.abs(Math.sin(time * 11 + k)) * kind.hop
      : Number(Math.sin(time * 2 + k * 2) > 0.9);
    if (hurries) child.setFlipX(dx < 0);
    child
      .setVisible(true)
      .setAlpha(image.alpha)
      .setDepth(child.y - top)
      .setDisplayOrigin(child.width / 2, child.height + Math.round(up)); // it hops; where it stands stays
  }
}
