import Phaser from "phaser";
import { HUMBUG, MAX, type Horde } from "./horde";
import { onIce } from "./ice";
import type { Night } from "./night";

const EVERY = [1.2, 2.6]; // s between two grumps doing something silly
const LASTS = { sneeze: 0.7, slip: 0.8, tangle: 4 }; // s each takes
const SEEN = 150; // px from the Wichtel one is picked within, so it is on screen
const SNEEZED = 8; // puffs of snow off its hat
type Quirk = keyof typeof LASTS;

/** Now and then a grumpy Humbug sneezes the snow off its hat, slips on the ice or is tangled in fairy lights: looks only, it
 * moves and hurts as ever. */
export class Quirks {
  readonly seen: Record<Quirk, number> = { sneeze: 0, slip: 0, tangle: 0 }; // read by tests
  private readonly images: readonly Phaser.GameObjects.Image[]; // the crowd's
  private readonly lights: Phaser.GameObjects.Image;
  private readonly puffs: Phaser.GameObjects.Particles.ParticleEmitter;
  private slot = -1; // who is at it
  private quirk: Quirk = "sneeze";
  private t = 0; // s into it
  private wait = EVERY[1];
  private last = 0;

  constructor(scene: Phaser.Scene, images: readonly Phaser.GameObjects.Image[]) {
    this.images = images;
    this.lights = scene.add.image(0, 0, "tangle").setVisible(false);
    this.puffs = scene.add.particles(0, 0, "puff", {
      emitting: false,
      maxAliveParticles: 40,
      lifespan: 500,
      speed: { min: 15, max: 50 },
      gravityY: 70,
      scale: 2,
      alpha: { start: 1, end: 0 },
    });
    this.puffs.setDepth(1e5 - 5);
  }

  /** After the crowd is drawn: turns and lifts the one image. */
  draw(n: Night, time: number) {
    const dt = Math.min(0.1, time - this.last);
    this.last = time;
    this.t += dt;
    this.wait -= dt;
    const { slot } = this;
    if (slot >= 0 && (this.t > LASTS[this.quirk] || !plain(n.horde, slot))) this.stop();
    if (this.slot < 0 && this.wait <= 0) this.start(n);
    if (this.slot >= 0) this.act(this.images[this.slot]);
  }

  private stop() {
    this.images[this.slot].setAngle(0);
    this.lights.setVisible(false);
    this.slot = -1;
    this.wait = Phaser.Math.FloatBetween(EVERY[0], EVERY[1]);
  }

  /** The first plain grump near him from a random slot on, and what suits it. */
  private start({ horde, wichtel: w, place }: Night) {
    const from = Phaser.Math.Between(0, MAX - 1);
    for (let k = 0; k < MAX; k++) {
      const i = (from + k) % MAX;
      if (!plain(horde, i) || Math.hypot(horde.x[i] - w.x, horde.y[i] - w.y) > SEEN) continue;
      const icy = (place.ground === "lake" || place.ground === "castle") && onIce(horde.x[i], horde.y[i]);
      this.slot = i;
      this.quirk = icy ? "slip" : Math.random() < 0.6 ? "sneeze" : "tangle";
      this.seen[this.quirk]++;
      this.t = 0;
      return;
    }
    this.wait = EVERY[0];
  }

  private act(image: Phaser.GameObjects.Image) {
    const t = this.t / LASTS[this.quirk];
    if (this.quirk === "slip") image.setAngle(t < 0.75 ? Math.min(90, t * 360) : (1 - t) * 360);
    else if (this.quirk === "tangle")
      this.lights
        .setVisible(true)
        .setPosition(image.x, image.y - 6)
        .setFlipX(Math.floor(this.t * 4) % 2 === 1) // so they twinkle
        .setDepth(image.depth + 0.4);
    else if (t < 0.6)
      image.setAngle(-12 * (t / 0.6)); // it winds up
    else {
      if (image.angle < 0) this.puffs.explode(SNEEZED, image.x, image.y - 13);
      image.setAngle(10 * (1 - t));
    }
  }
}

/** A grumpy Humbug without an attack of its own: no quirk covers a warning. */
const plain = (horde: Horde, i: number) => horde.grumpy(i) && horde.kind[i] === HUMBUG && horde.held[i] <= 0;
