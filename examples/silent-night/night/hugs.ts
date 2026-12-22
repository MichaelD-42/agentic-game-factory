import Phaser from "phaser";
import { CALM, HUMBUG, MAX } from "./horde";
import type { Night } from "./night";

const EVERY = 10; // s at least between two hugs
const NEAR = 70; // px from him a grump just calmed comes for one
const READY = 0.3; // s after it was calmed: its gape is over
const RUN = 0.25; // s it runs to him, and back
const HOLDS = 0.8; // s it squeezes
const LASTS = RUN + HOLDS + RUN; // it still waddles off afterwards
const BESIDE = 14; // px from his middle it hugs
const RISE = 14; // px the heart goes up

/** Now and then a grump he has just calmed runs back for a quick squeeze. Looks only: the grump waddles off as ever. */
export class Hugs {
  given = 0; // read by tests
  private readonly images: readonly Phaser.GameObjects.Image[]; // the crowd's
  private readonly shadows: readonly Phaser.GameObjects.Image[];
  private readonly heart: Phaser.GameObjects.Image;
  private slot = -1;
  private side = 1;
  private t = 0; // s into it
  private wait = 0;
  private last = 0;

  constructor(
    scene: Phaser.Scene,
    images: readonly Phaser.GameObjects.Image[],
    shadows: readonly Phaser.GameObjects.Image[],
  ) {
    this.images = images;
    this.shadows = shadows;
    this.heart = scene.add.image(0, 0, "heart").setVisible(false);
  }

  /** After the crowd is drawn: moves the one image to him and back. */
  draw(n: Night, time: number) {
    const dt = Math.min(0.1, time - this.last);
    this.last = time;
    this.wait -= dt;
    this.t += dt;
    if (this.slot >= 0 && (this.t > LASTS || !n.horde.alive[this.slot] || n.asleep || n.won)) this.slot = -1;
    if (this.slot < 0 && this.wait <= 0 && !n.won && !n.asleep) this.start(n);
    this.heart.setVisible(this.slot >= 0 && this.t > RUN);
    if (this.slot >= 0) this.squeeze(n);
  }

  private start({ horde, wichtel: w }: Night) {
    for (let i = 0; i < MAX; i++) {
      const since = CALM - horde.calm[i];
      if (!horde.alive[i] || horde.kind[i] !== HUMBUG || since < READY || since > 2 * READY) continue;
      if (Math.hypot(horde.x[i] - w.x, horde.y[i] - w.y) > NEAR) continue;
      this.slot = i;
      this.side = horde.x[i] < w.x ? -1 : 1;
      this.t = 0;
      this.wait = EVERY;
      this.given++;
      return;
    }
  }

  private squeeze({ wichtel: w }: Night) {
    const image = this.images[this.slot];
    const there = Phaser.Math.Clamp(Math.min(this.t, LASTS - this.t) / RUN, 0, 1);
    const wiggle = there === 1 ? Math.round(Math.sin(this.t * 16)) : 0;
    const x = Math.round(Phaser.Math.Linear(image.x, w.x + this.side * BESIDE, there)) + wiggle;
    const y = Math.round(Phaser.Math.Linear(image.y, w.y + 1, there));
    image.setPosition(x, y).setFlipX(this.side > 0);
    this.shadows[this.slot].setPosition(x, y);
    const up = Phaser.Math.Clamp((this.t - RUN) / (LASTS - RUN), 0, 1);
    this.heart
      .setPosition(Math.round((x + w.x) / 2), Math.round(w.y - 36 - up * RISE))
      .setAlpha(1 - up ** 3)
      .setDepth(image.depth + 40);
  }
}
