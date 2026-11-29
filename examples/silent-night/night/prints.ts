import Phaser from "phaser";

const COUNT = 40; // footprints alive at once, the oldest reused for the next step
const FADE = 4; // s until a footprint is gone
const GAP = 5; // px walked per footprint: his boots are 2 px, his stride short
const SPREAD = 1; // px either side of the walk line, left boot then right

/** Footprints and a puff of powder snow behind the Wichtel, from fixed pools. */
export class Prints {
  private readonly pool: Phaser.GameObjects.Image[] = [];
  private readonly powder: Phaser.GameObjects.Particles.ParticleEmitter;
  private next = 0;
  private walked = 0;
  private lastX = 0;
  private lastY = 0;

  constructor(scene: Phaser.Scene) {
    for (let i = 0; i < COUNT; i++) this.pool.push(scene.add.image(0, 0, "print").setDepth(-1e5).setAlpha(0));
    this.powder = scene.add.particles(0, 0, "puff", {
      lifespan: { min: 250, max: 500 },
      speed: { min: 8, max: 24 },
      angle: { min: 200, max: 340 }, // kicked up and back
      gravityY: 70,
      alpha: { start: 0.9, end: 0 },
      emitting: false,
    });
  }

  /** Follows the feet at (x, y): a footprint and a little powder every GAP px walked. */
  follow(x: number, y: number, depth: number, delta: number) {
    const dx = x - this.lastX;
    const dy = y - this.lastY;
    this.walked += Math.hypot(dx, dy);
    this.lastX = x;
    this.lastY = y;
    if (this.walked >= GAP && this.walked < 4 * GAP) this.step(x, y, Math.abs(dy) > Math.abs(dx));
    if (this.walked >= GAP) this.walked = 0; // a jump (the first frame, a restart) leaves no print
    this.powder.setDepth(depth + 0.5);
    const loss = delta / 1000 / FADE;
    for (const print of this.pool) if (print.alpha > 0) print.setAlpha(Math.max(0, print.alpha - loss));
  }

  private step(x: number, y: number, vertical: boolean) {
    const side = this.next % 2 ? SPREAD : -SPREAD;
    this.pool[this.next].setPosition(x + (vertical ? side : 0), y + (vertical ? 0 : side)).setAlpha(1);
    this.next = (this.next + 1) % COUNT;
    this.powder.explode(2, x, y);
  }
}
