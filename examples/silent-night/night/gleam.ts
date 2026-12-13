import Phaser from "phaser";
import { LYING } from "./baubles";
import { LENGTH } from "./star";
import type { Night } from "./night";

const MIDDLE = 8; // px above the feet: the Wichtel's middle, where the beam leaves him
const GLOWS = 10; // glows along the star's beam
const HOVER = 30; // px above his feet the star hangs
const SHARDS = 14; // glass shards a popped bauble bursts into
const GALLOP = 0.12; // s per leg frame of a galloping reindeer

/** Draws the Workshop's gifts: baubles in the snow and their pops, the Christmas star and its beam, a galloping reindeer. */
export class Gleam {
  private readonly baubles: Phaser.GameObjects.Image[] = [];
  private readonly glows: Phaser.GameObjects.Image[] = [];
  private readonly star: Phaser.GameObjects.Image;
  private readonly reindeer: Phaser.GameObjects.Image;
  private readonly glass: Phaser.GameObjects.Particles.ParticleEmitter;
  private popped = 0; // pops drawn so far

  constructor(scene: Phaser.Scene) {
    for (let b = 0; b < LYING; b++)
      this.baubles.push(scene.add.image(0, 0, "bauble").setOrigin(0.5, 1).setVisible(false));
    for (let g = 0; g < GLOWS; g++) this.glows.push(scene.add.image(0, 0, "beam").setVisible(false));
    this.star = scene.add.image(0, 0, "xmas-star").setVisible(false);
    this.reindeer = scene.add.image(0, 0, "reindeer").setOrigin(0.5, 1).setVisible(false);
    this.glass = scene.add
      .particles(0, 0, "flake", {
        emitting: false,
        maxAliveParticles: 2 * SHARDS,
        lifespan: { min: 250, max: 450 },
        speed: { min: 40, max: 110 },
        gravityY: 140,
        tint: [0xc8423b, 0xeef4f8, 0xfde68a], // the bauble's red glass, its glint and its cap
      })
      .setDepth(1e5 - 4);
  }

  /** (x, y) is where the Wichtel is drawn this frame, so the star and its beam stay on him. */
  draw(n: Night, x: number, y: number, time: number, top: number) {
    const shown = !n.asleep && !n.won; // a stopped night leaves nothing hanging in the air
    this.drop(n, top);
    this.beam(n, x, y, top, shown && n.tiers.star > 0);
    const { reindeer: r } = n;
    const running = shown && r.out >= 0;
    this.reindeer.setVisible(running);
    if (running)
      this.reindeer
        .setTexture(Math.floor(time / GALLOP) % 2 ? "reindeer-1" : "reindeer")
        .setFlipX(r.way < 0)
        .setPosition(Math.round(r.x), Math.round(r.y) + 6) // its feet a little below the line it calms, its body on it
        .setDepth(r.y - top + 6);
  }

  /** Each bauble lying in the snow, and a burst of glass where one popped. */
  private drop(n: Night, top: number) {
    const { baubles: b } = n;
    for (let k = 0; k < LYING; k++) {
      const image = this.baubles[k];
      image.setVisible(b.alive[k] === 1);
      if (b.alive[k]) image.setPosition(Math.round(b.x[k]), Math.round(b.y[k])).setDepth(b.y[k] - top);
    }
    if (b.popped > this.popped) this.glass.explode(SHARDS, b.pop.x, b.pop.y - 4);
    this.popped = b.popped;
  }

  /** The star over his head and its beam of glows reaching out from him the way it points. */
  private beam(n: Night, x: number, y: number, top: number, on: boolean) {
    this.star.setVisible(on);
    if (on) this.star.setPosition(x, y - HOVER).setDepth(1e5 - 6);
    const reach = LENGTH * n.wichtel.far;
    const { angle } = n.star;
    for (let g = 0; g < GLOWS; g++) {
      const glow = this.glows[g].setVisible(on);
      if (!on) continue;
      const along = ((g + 1) / GLOWS) * reach;
      glow
        .setPosition(
          Math.round(x + Math.cos(angle) * along),
          Math.round(y - MIDDLE + Math.sin(angle) * along),
        )
        .setAlpha(1 - g / (GLOWS + 4))
        .setDepth(1e5 - 7);
    }
  }
}
