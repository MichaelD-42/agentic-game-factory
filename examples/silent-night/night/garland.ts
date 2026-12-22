import type Phaser from "phaser";
import { DECKED, GrumpyFir } from "./grumpyfir";
import type { Night } from "./night";
import { ROOTS, STAY } from "./roots";

const GROUND = -1e5 + 3; // the marks lie on the snow, over the shadows
const RISING = 0.08; // s a root shows only its tip, coming up and going back
const COLOURS = 4;
const POP = 0.25; // s a new bauble bounces
// px from his feet each one hangs, in the order the cookies hang them: spread over him, clear of his face.
const HOOKS = [
  [-14, -64],
  [22, -21],
  [4, -86],
  [-24, -19],
  [12, -62],
  [0, -15],
  [-6, -78],
  [31, -16],
  [-1, -67],
  [-32, -15],
  [8, -76],
  [-12, -17],
];
const LEAN = 8 / 60; // of a hook's height it goes aside as he sways: as paint/court.ts leans him

/** What only the Grumpy Fir has: the line of roots, marked and then out of the snow, and the baubles the cookies hang on him. */
export class Garland {
  readonly baubles: Phaser.GameObjects.Image[]; // read by tests
  private readonly roots: Phaser.GameObjects.Image[];
  private readonly since = new Float64Array(DECKED); // when each was hung

  constructor(scene: Phaser.Scene) {
    const pool = (size: number, key: (k: number) => string) =>
      Array.from({ length: size }, (_, k) => scene.add.image(0, 0, key(k)).setVisible(false));
    this.roots = pool(ROOTS, () => "rootmark");
    this.baubles = pool(DECKED, (k) => `deco-${k % COLOURS}`);
  }

  /** Draws them over `images`, the crowd's, each already where it stands. */
  draw(n: Night, images: readonly Phaser.GameObjects.Image[], time: number, top: number) {
    const { general: fir } = n;
    if (!(fir instanceof GrumpyFir)) return;
    this.line(fir, n.asleep || n.won, top);
    const count = fir.decked(n.horde);
    for (let k = 0; k < DECKED; k++) {
      const bauble = this.baubles[k];
      const on = k < count && images[fir.slot].visible;
      if (on && !bauble.visible) this.since[k] = time;
      bauble.setVisible(on);
      if (on) this.hang(bauble, k, images[fir.slot], time);
    }
  }

  private hang(bauble: Phaser.GameObjects.Image, k: number, fir: Phaser.GameObjects.Image, time: number) {
    const [x, y] = HOOKS[k];
    const lean = leans(fir.texture.key) * -y * LEAN;
    const pop = Math.max(0, 1 - (time - this.since[k]) / POP);
    bauble
      .setPosition(Math.round(fir.x + (fir.flipX ? -1 : 1) * (x + lean)), Math.round(fir.y + y))
      .setScale(1 + pop)
      .setDepth(fir.depth + 0.2);
  }

  /** Each root: a red crack while he warns, then its tip, then all of it. */
  private line({ roots }: GrumpyFir, stopped: boolean, top: number) {
    for (let k = 0; k < ROOTS; k++) {
      const image = this.roots[k];
      const up = roots.up(k);
      const waits = roots.marked || roots.life[k] > STAY;
      image.setVisible(!stopped && (up || waits));
      if (!image.visible) continue;
      const life = roots.life[k];
      const tip = life < RISING || life > STAY - RISING;
      image
        .setTexture(up ? (tip ? "root-0" : "root-1") : "rootmark")
        .setOrigin(0.5, up ? 1 : 0.5)
        .setPosition(Math.round(roots.x[k]), Math.round(roots.y[k]) + (up ? 2 : 0))
        .setDepth(up ? roots.y[k] - top : GROUND);
    }
  }
}

/** Which way his picture leans: he sways as he shakes and as he reels. */
function leans(key: string) {
  if (key.endsWith("lean-0") || key.endsWith("dizzy-0")) return -1;
  return key.endsWith("lean-1") || key.endsWith("dizzy-1") ? 1 : 0;
}
