import Phaser from "phaser";
import { HUMBUG, MAX, type Horde } from "./horde";
import { onIce } from "./ice";
import type { Night } from "./night";

const EVERY = [1.2, 2.6]; // s between two grumps doing something silly
const LASTS = { sneeze: 0.7, slip: 0.8, tangle: 4, yawn: 1.8, teddy: 4, taste: 2.2, bonk: 1.3 }; // s each takes
const CLOSE = 28; // px between two grumps that bump into each other
const SEEN = 150; // px from the Wichtel one is picked within, so it is on screen
const SNEEZED = 8; // puffs of snow off its hat
type Quirk = keyof typeof LASTS;
/** What shows with a quirk: its picture and where, px from the grump's feet. */
const SHOWS: Partial<Record<Quirk, [key: string, x: number, y: number]>> = {
  tangle: ["tangle", 0, -8],
  yawn: ["yawn", 11, -25],
  teddy: ["teddy", 2, -6],
  taste: ["flake", 4, -11],
  bonk: ["puzzled", 0, -30],
};
const TURNS: Quirk[] = ["sneeze", "tangle", "bonk", "yawn", "teddy", "taste"]; // on the snow, in turn

/** Now and then a grumpy Humbug sneezes the snow off its hat, slips on the ice, is tangled in fairy lights, yawns, hugs its
 * teddy, tastes a snowflake or bumps into another: looks only, it moves and hurts as ever. */
export class Quirks {
  readonly seen: Record<Quirk, number> = {
    sneeze: 0,
    slip: 0,
    tangle: 0,
    yawn: 0,
    teddy: 0,
    taste: 0,
    bonk: 0,
  }; // read by tests
  private readonly images: readonly Phaser.GameObjects.Image[]; // the crowd's
  private readonly prop: Phaser.GameObjects.Image;
  private readonly puffs: Phaser.GameObjects.Particles.ParticleEmitter;
  private slot = -1; // who is at it
  private turn = 0;
  private other = -1; // and whom it bumped into
  private quirk: Quirk = "sneeze";
  private t = 0; // s into it
  private wait = EVERY[1];
  private last = 0;

  constructor(scene: Phaser.Scene, images: readonly Phaser.GameObjects.Image[]) {
    this.images = images;
    this.prop = scene.add.image(0, 0, "tangle").setVisible(false);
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
    const parted = this.other >= 0 && !plain(n.horde, this.other);
    if (slot >= 0 && (this.t > LASTS[this.quirk] || parted || !plain(n.horde, slot))) this.stop();
    if (this.slot < 0 && this.wait <= 0) this.start(n);
    if (this.slot >= 0) this.act(this.images[this.slot]);
  }

  private stop() {
    this.images[this.slot].setAngle(0);
    if (this.other >= 0) this.images[this.other].setAngle(0);
    this.prop.setVisible(false);
    this.slot = this.other = -1;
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
      const next = icy ? "slip" : TURNS[this.turn++ % TURNS.length];
      this.other = next === "bonk" ? beside(horde, i) : -1;
      this.quirk = next === "bonk" && this.other < 0 ? "sneeze" : next; // nobody near enough to bump into
      this.seen[this.quirk]++;
      this.t = 0;
      return;
    }
    this.wait = EVERY[0];
  }

  private act(image: Phaser.GameObjects.Image) {
    const t = this.t / LASTS[this.quirk];
    const shows = SHOWS[this.quirk];
    if (shows) this.show(image, shows, t);
    if (this.quirk === "slip") image.setAngle(t < 0.75 ? Math.min(90, t * 360) : (1 - t) * 360);
    else if (this.quirk === "sneeze") this.sneeze(image, t);
    else if (this.quirk === "yawn" || this.quirk === "taste")
      image.setAngle(-14 * Math.sin(t * Math.PI)); // its head back
    else if (this.quirk === "bonk") {
      const reel = Math.sin(t * Math.PI * 4) * 16 * (1 - t);
      image.setAngle(reel);
      this.images[this.other].setAngle(-reel);
    }
  }

  private show(image: Phaser.GameObjects.Image, [key, x, y]: [string, number, number], t: number) {
    const twinkle = this.quirk === "tangle" && Math.floor(this.t * 4) % 2 === 1;
    const rise = this.quirk === "yawn" ? t * 10 : this.quirk === "taste" ? 22 * Math.max(0, 1 - t * 1.4) : 0; // a z goes up, a flake comes down
    this.prop
      .setTexture(key)
      .setVisible(this.quirk !== "taste" || t < 0.75)
      .setPosition(image.x + x, Math.round(image.y + y - rise))
      .setFlipX(twinkle)
      .setDepth(image.depth + 0.4);
  }

  private sneeze(image: Phaser.GameObjects.Image, t: number) {
    if (t < 0.6) return void image.setAngle(-12 * (t / 0.6)); // it winds up
    if (image.angle < 0) this.puffs.explode(SNEEZED, image.x, image.y - 20);
    image.setAngle(10 * (1 - t));
  }
}

/** Another plain grump close enough to bump into, else -1. */
function beside(horde: Horde, i: number) {
  for (let k = 0; k < MAX; k++)
    if (k !== i && plain(horde, k) && Math.hypot(horde.x[k] - horde.x[i], horde.y[k] - horde.y[i]) < CLOSE)
      return k;
  return -1;
}

/** A grumpy Humbug without an attack of its own: no quirk covers a warning. */
const plain = (horde: Horde, i: number) => horde.grumpy(i) && horde.kind[i] === HUMBUG && horde.held[i] <= 0;
