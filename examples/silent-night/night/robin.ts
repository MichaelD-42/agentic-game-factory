import Phaser from "phaser";

const FAR = 70; // px from him it follows
const NEAR = 34; // px from him it hops away: never close enough to fetch, so nobody takes it for a pickup
const HOP = 0.28; // s a hop takes
const REST = 0.5; // s between two hops while it has nowhere to be
const LEAP = [14, 30]; // px a hop covers, following and fleeing: faster than he walks
const HIGH = 6; // px a hop rises
const LOST = 420; // px away it flies after him, and lands nearer

/** A robin that follows the Wichtel and hops off when he comes close; looks only. */
export class Robin {
  readonly image: Phaser.GameObjects.Image; // read by tests
  private x: number;
  private y: number;
  private fromX = 0;
  private fromY = 0;
  private hop = HOP; // s into this hop
  private last = 0;

  constructor(scene: Phaser.Scene, x: number, y: number) {
    this.x = x + FAR;
    this.y = y - 20;
    this.image = scene.add.image(this.x, this.y, "robin").setOrigin(0.5, 1);
  }

  /** (wx, wy): the Wichtel's feet; `top`: the view's top edge. */
  draw(wx: number, wy: number, top: number, time: number) {
    const dt = Math.min(0.1, time - this.last);
    this.last = time;
    this.hop += dt;
    const dx = this.x - wx;
    const dy = this.y - wy;
    const d = Math.hypot(dx, dy) || 1;
    if (d > LOST) [this.x, this.y, this.hop] = [wx + (dx / d) * FAR * 2, wy + (dy / d) * FAR * 2, HOP];
    else if (d < NEAR && this.hop >= HOP) this.leap(dx / d, dy / d, LEAP[1]);
    else if (d > FAR && this.hop >= HOP + REST * Phaser.Math.Clamp(2 - d / FAR, 0, 1))
      this.leap(-dx / d, -dy / d, LEAP[0] + Math.min(16, d - FAR));
    const t = Math.min(1, this.hop / HOP);
    const x = t < 1 ? Phaser.Math.Linear(this.fromX, this.x, t) : this.x;
    const y = t < 1 ? Phaser.Math.Linear(this.fromY, this.y, t) : this.y;
    this.image
      .setTexture(t < 1 ? "robin-hop" : "robin")
      .setPosition(Math.round(x), Math.round(y - Math.sin(t * Math.PI) * HIGH))
      .setDepth(y - top);
  }

  private leap(ux: number, uy: number, px: number) {
    this.fromX = this.x;
    this.fromY = this.y;
    this.x += ux * px;
    this.y += uy * px;
    this.hop = 0;
    this.image.setFlipX(ux < 0);
  }
}
