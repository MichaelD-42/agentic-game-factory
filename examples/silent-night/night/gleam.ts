import Phaser from "phaser";
import { LYING } from "./baubles";
import { LENGTH, LONGER } from "./star";
import { ABREAST, HALT } from "./reindeer";
import type { Night } from "./night";
import { play } from "./sound";

const MIDDLE = 14; // px above the feet: the Wichtel's middle, where the beam leaves him
const GLOWS = 16; // glows along the star's beam
const NORTH = 24; // and along each of the Northern star's two: closer together, bright to the tip
const HOVER = 48; // px above his feet the star hangs
const SHARDS = 14; // glass shards a popped bauble bursts into
const GALLOP = 0.12; // s per leg frame of a galloping reindeer
const GARLAND = ["bauble", "bauble-green", "bauble-ice"]; // never yellow, which is loot
const HERD = 3; // reindeer a herd gallops
const HOP = 4; // px it hops as it stops by him, bells ringing

/** Draws the Workshop's gifts: baubles in the snow and their pops, the Christmas star and its beam (two for the Northern star),
 * a galloping reindeer (three for the herd). */
export class Gleam {
  private readonly baubles: Phaser.GameObjects.Image[] = [];
  private readonly glows: Phaser.GameObjects.Image[] = [];
  private readonly star: Phaser.GameObjects.Image;
  private readonly herd: Phaser.GameObjects.Image[] = [];
  private readonly glass: Phaser.GameObjects.Particles.ParticleEmitter;
  private popped = 0; // pops drawn so far
  private halted = false; // it stood by him in the last frame

  constructor(scene: Phaser.Scene) {
    for (let b = 0; b < LYING; b++)
      this.baubles.push(scene.add.image(0, 0, "bauble").setOrigin(0.5, 1).setVisible(false));
    for (let g = 0; g < 2 * NORTH; g++)
      this.glows.push(scene.add.image(0, 0, "beam").setBlendMode(Phaser.BlendModes.ADD).setVisible(false)); // the Northern star's second beam too
    this.star = scene.add.image(0, 0, "xmas-star").setVisible(false);
    for (let k = 0; k < HERD; k++)
      this.herd.push(scene.add.image(0, 0, "galloper").setOrigin(0.5, 1).setVisible(false));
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
    this.gallop(n, time, top, shown);
  }

  /** px off the snow as it stands by him `halt` s more, its bells ringing once. */
  private hop(halt: number) {
    if (halt > 0 && !this.halted) play("reindeer");
    this.halted = halt > 0;
    return halt > 0 ? Math.round(Math.sin((1 - halt / HALT) * Math.PI) * HOP) : 0;
  }

  private gallop({ reindeer: r }: Night, time: number, top: number, shown: boolean) {
    const hop = this.hop(shown && r.out >= 0 ? r.halt : 0);
    for (let k = 0; k < HERD; k++) {
      const beside = k === 0 ? 0 : k === 1 ? -ABREAST : ABREAST; // the herd's others on either side
      const image = this.herd[k].setVisible(shown && r.out >= 0 && (k === 0 || r.side > 0));
      if (!image.visible) continue;
      const ly = r.y + r.dx * beside;
      image
        .setTexture(!this.halted && Math.floor(time / GALLOP + k) % 2 ? "galloper-1" : "galloper") // out of step with each other
        .setFlipX(r.dx < 0)
        .setPosition(Math.round(r.x - r.dy * beside), Math.round(ly) + 9 - hop) // its feet a little below the line it calms, its body on it
        .setDepth(ly - top + 9);
    }
  }

  /** Each bauble lying in the snow, and a burst of glass where one popped. */
  private drop(n: Night, top: number) {
    const { baubles: b } = n;
    for (let k = 0; k < LYING; k++) {
      const image = this.baubles[k];
      image.setVisible(b.alive[k] === 1);
      if (b.alive[k])
        image
          .setTexture(GARLAND[n.tiers.garland > 0 ? k % GARLAND.length : 0])
          .setPosition(Math.round(b.x[k]), Math.round(b.y[k]))
          .setDepth(b.y[k] - top);
    }
    if (b.popped > this.popped) this.glass.explode(SHARDS, b.pop.x, b.pop.y - 4);
    this.popped = b.popped;
  }

  /** The star over his head and its beam of glows reaching out from him the way it points. */
  private beam(n: Night, x: number, y: number, top: number, on: boolean) {
    this.star.setVisible(on);
    if (on) this.star.setPosition(x, y - HOVER).setDepth(1e5 - 6);
    const north = n.tiers.northstar > 0;
    const reach = LENGTH * n.wichtel.far * (north ? LONGER : 1);
    const count = north ? NORTH : GLOWS; // along one beam
    for (let g = 0; g < 2 * NORTH; g++) {
      const glow = this.glows[g].setVisible(on && g < (north ? 2 * NORTH : GLOWS));
      if (!glow.visible) continue;
      const angle = n.star.angle + (g < count ? 0 : Math.PI);
      const along = (((g % count) + 1) / count) * reach;
      glow
        .setPosition(
          Math.round(x + Math.cos(angle) * along),
          Math.round(y - MIDDLE + Math.sin(angle) * along),
        )
        .setAlpha(north ? 0.55 : 1 - g / (GLOWS + 4))
        .setDepth(1e5 - 7);
    }
  }
}
