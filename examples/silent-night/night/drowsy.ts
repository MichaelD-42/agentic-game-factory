import Phaser from "phaser";
import type { Night } from "./night";
import { play } from "./sound";
import { STYLE } from "./sleepy";

const W = 480; // px: both textures, stretched over the view
const H = 270;
const BANDS = 10; // steps the dark comes in from the edge, so it stays pixel art
const WIDE = 1.7; // times the view the dark's ring is with the first mug lost: only the corners
const TIGHT = 1.02; // and on the last mug: the middle two thirds stay clear, so no warning near him is hidden
const DARK = 0.85; // how dark its edge is on the last mug
const EASE = 3; // per second it closes or opens
const DROOP = 0.6; // s a drooping eyelid takes down and up again
const LIDS = 0.2; // share of the view each lid covers at its lowest: never his own row
const YAWNS = 7; // s between two droops on the last mug

/** A dark ring and an eyelid, baked once. */
export function bakeDrowsy(scene: Phaser.Scene) {
  const ring = scene.textures.createCanvas("drowsy", W, H)!;
  const ctx = ring.getContext();
  const image = ctx.createImageData(W, H);
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const d = Math.hypot((x - W / 2) / (W / 2), (y - H / 2) / (H / 2)) + ((x + y) % 2) * 0.03; // the bands' edges dithered
      const band = Math.floor(Phaser.Math.Clamp((d - 0.62) / 0.5, 0, 1) * BANDS) / BANDS;
      image.data.set([11, 17, 24, Math.round(255 * band)], (y * W + x) * 4);
    }
  ctx.putImageData(image, 0, 0);
  ring.refresh();
  const lid = scene.textures.createCanvas("eyelid", W, H / 2)!;
  const skin = lid.getContext();
  skin.fillStyle = "#0b1118";
  for (let x = 0; x < W; x++)
    skin.fillRect(x, 0, 1, Math.round((H / 2) * (0.72 + 0.28 * Math.sin((x / W) * Math.PI))));
  lid.refresh();
}

/** The Wichtel gets sleepier with every mug lost: the view's edges darken and close in, his eyelids droop once at each loss,
 * and on the last mug they keep drooping while he yawns. */
export class Drowsy {
  readonly ring: Phaser.GameObjects.Image; // read by tests
  readonly lids: Phaser.GameObjects.Image[]; // read by tests
  private readonly z: Phaser.GameObjects.Text;
  private readonly scene: Phaser.Scene;
  private tired = 0; // 0 with every mug full, 1 on the last, eased
  private droop = Infinity; // s into the lids' droop
  private yawn = YAWNS; // s to the next one on the last mug
  private cocoa = Infinity;

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
    const over = (key: string) =>
      scene.add
        .image(0, 0, key)
        .setScrollFactor(0)
        .setDepth(1e5 - 2);
    this.ring = over("drowsy").setAlpha(0);
    this.lids = [0, 1].map((k) =>
      over("eyelid")
        .setOrigin(0.5, 1)
        .setFlipY(k === 1)
        .setVisible(false),
    );
    this.lids[1].setOrigin(0.5, 0);
    this.z = scene.add
      .text(0, 0, "z", { ...STYLE, color: "#eef4f8" })
      .setScrollFactor(0)
      .setDepth(1e5 - 2)
      .setAlpha(0);
  }

  draw(n: Night, dt: number) {
    const up = !n.asleep && !n.won;
    const aim = n.won ? 0 : (n.mugs - Math.max(1, n.cocoa)) / (n.mugs - 1);
    this.tired += (aim - this.tired) * Math.min(1, EASE * dt);
    const { width, height } = this.scene.scale;
    const wide = Phaser.Math.Linear(WIDE, TIGHT, this.tired);
    this.ring
      .setPosition(width / 2, height / 2)
      .setDisplaySize(width * wide, height * wide)
      .setAlpha(DARK * Math.min(1, this.tired * 1.4));
    if (n.cocoa < this.cocoa && this.cocoa < Infinity) this.droop = 0;
    this.cocoa = n.cocoa;
    this.yawn = up && n.cocoa === 1 ? this.yawn - dt : YAWNS;
    if (this.yawn <= 0) {
      this.yawn = YAWNS;
      this.droop = 0;
      play("yawn");
    }
    this.droop += dt;
    this.close(up, width, height);
  }

  /** Both lids sink and rise again, deeper the fewer mugs are left, and a z drifts up from him. */
  private close(up: boolean, width: number, height: number) {
    const t = this.droop / DROOP;
    const shut = up && t < 1 ? Math.sin(t * Math.PI) * LIDS * (0.4 + 0.6 * this.tired) : 0;
    this.lids.forEach((lid, k) =>
      lid
        .setVisible(shut > 0)
        .setDisplaySize(width, height / 2)
        .setPosition(width / 2, Math.round(k === 0 ? height * shut : height * (1 - shut))),
    );
    const s = this.droop / (3 * DROOP);
    this.z
      .setAlpha(up && s < 1 && this.tired > 0.9 ? 1 - s : 0)
      .setPosition(Math.round(width / 2 + 8 + s * 6), Math.round(height / 2 - 30 - s * 18));
  }
}
