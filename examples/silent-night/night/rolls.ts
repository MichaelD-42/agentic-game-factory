import type Phaser from "phaser";
import { PUDDLES } from "./dough";
import { MAX } from "./horde";
import type { Juice } from "./juice";
import type { Night } from "./night";
import { PINS } from "./pin";
import { Poofs } from "./poofs";
import { play } from "./sound";

const TURN = 0.06; // s per frame of a rolling pin
const FRAMES = ["pin-roll-0", "pin-roll-1", "pin-roll-2"];
const WIDER = 1.35; // how a flattened grump looks: as broad, and as low
const LOWER = 0.35;
const RISES = 0.2; // s it takes to spring up again
const FADES = 1.5; // s a puddle fades as it dries
const EIGHTH = Math.PI / 4;
const BITS = 14; // crumbs a gingerbread man breaks into

/** The angle of (dx, dy) in eighths of a turn, so a turned picture's pixels stay crisp. */
export const eighth = (dx: number, dy: number) => Math.round(Math.atan2(dy, dx) / EIGHTH) * EIGHTH;

/** Draws what the bakery brought: Pipari's rolling pins, the grumps they flatten, the Baker's dough on the floor, and a gingerbread
 * man going to pieces. */
export class Rolls {
  readonly pins: Phaser.GameObjects.Image[]; // read by tests
  readonly puddles: Phaser.GameObjects.Image[]; // read by tests
  private readonly lay = new Uint8Array(MAX); // flattened last frame
  private readonly juice: Juice;
  private readonly poofs: Poofs;
  private readonly bits: Phaser.GameObjects.Particles.ParticleEmitter;
  private broken = 0;
  private rolled = false;

  constructor(scene: Phaser.Scene, juice: Juice) {
    this.juice = juice;
    this.poofs = new Poofs(scene, 4);
    this.pins = Array.from({ length: PINS }, () => scene.add.image(0, 0, FRAMES[0]).setVisible(false));
    this.puddles = Array.from({ length: PUDDLES }, () =>
      scene.add
        .image(0, 0, "puddle")
        .setDepth(-1e5 + 2)
        .setVisible(false),
    );
    this.bits = scene.add
      .particles(0, 0, "flake", {
        emitting: false,
        maxAliveParticles: 3 * BITS,
        lifespan: { min: 250, max: 550 },
        speed: { min: 40, max: 120 },
        gravityY: 260,
        scale: { min: 1, max: 2 },
        tint: [0x8a5a34, 0xb07c4c, 0xffffff],
      })
      .setDepth(1e5 - 5);
  }

  draw(n: Night, images: Phaser.GameObjects.Image[], time: number, top: number) {
    this.poofs.draw(time);
    this.roll(n, time, top);
    this.flatten(n, images);
    this.spread(n);
    const { horde } = n;
    if (horde.broken !== this.broken) {
      this.bits.explode(BITS, horde.brokeX, horde.brokeY - 14);
      this.poofs.rise(horde.brokeX, horde.brokeY, time, top);
      this.juice.shake(0.08, 2);
      play("snap", 0, horde.brokeX - n.wichtel.x);
    }
    this.broken = horde.broken;
  }

  private roll({ pin, asleep, won }: Night, time: number, top: number) {
    const rolling = pin.out >= 0 && !asleep && !won;
    if (rolling && !this.rolled) play("roll");
    this.rolled = rolling;
    for (let k = 0; k < PINS; k++) {
      const image = this.pins[k].setVisible(rolling && k < pin.rolling);
      if (!image.visible) continue;
      image
        .setTexture(FRAMES[Math.floor(time / TURN) % FRAMES.length])
        .setPosition(Math.round(pin.x[k]), Math.round(pin.y[k]) - 5)
        .setRotation(eighth(pin.dx, pin.dy))
        .setDepth(pin.y[k] - top + 1);
    }
  }

  /** Whom a pin rolled over lies flat, then springs up. */
  private flatten({ pin: { flat } }: Night, images: Phaser.GameObjects.Image[]) {
    for (let i = 0; i < MAX; i++) {
      if (flat[i] === 0 && !this.lay[i]) continue;
      const t = Math.min(1, flat[i] / RISES);
      images[i].setScale(1 + (WIDER - 1) * t, 1 - (1 - LOWER) * t);
      this.lay[i] = Number(t > 0);
    }
  }

  private spread({ general: { dough }, won }: Night) {
    for (let k = 0; k < PUDDLES; k++) {
      const left = dough && !won ? dough.left[k] : 0;
      this.puddles[k].setVisible(left > 0);
      if (dough && left > 0)
        this.puddles[k]
          .setPosition(Math.round(dough.x[k]), Math.round(dough.y[k]))
          .setAlpha(Math.min(1, left / FADES));
    }
  }
}
