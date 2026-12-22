import Phaser from "phaser";
import { DEEP, HALF, LONG } from "./avalanche";
import type { Night } from "./night";
import { LARGE, SMALL, SNOWBALLS } from "./rollers";

const GROUND = -1e5 + 2; // on the snow, over the shadows
const OVER = 1e5 - 30; // over huts and rocks, which would hide the warning
const DOTS = 14; // down either edge of the avalanche's band
const REACH = 2 * LONG + DEEP; // px the band is long
const SIZES = 3; // a snowball is painted in, and
const TURNS = 4; // quarter turns of each
const TURN = 11; // px it rolls each quarter turn
const BALLS = Array.from(
  { length: SIZES * TURNS },
  (_, k) => `rollball-${Math.floor(k / TURNS)}-${k % TURNS}`,
);
const TUMBLE = 0.09; // s per frame of the falling snow
const FALLS = ["avalanche-0", "avalanche-1", "avalanche-2"];
const FLURRY = 3; // flakes it throws up each frame

/** Draws the snowy mountain's own: the hares' rolling snowballs, the red band an avalanche will come down, and the snow that falls. */
export class Slopes {
  readonly balls: Phaser.GameObjects.Image[]; // read by tests
  readonly band: Phaser.GameObjects.Rectangle; // read by tests
  readonly snow: Phaser.GameObjects.Image; // read by tests
  private readonly dots: Phaser.GameObjects.Image[];
  private readonly flurry: Phaser.GameObjects.Particles.ParticleEmitter;

  constructor(scene: Phaser.Scene) {
    const { add } = scene;
    this.balls = Array.from({ length: SNOWBALLS }, () => add.image(0, 0, BALLS[0]).setVisible(false));
    this.band = add
      .rectangle(0, 0, 2 * HALF, REACH, 0xff3020, 0.2)
      .setOrigin(0.5, 0)
      .setDepth(GROUND)
      .setVisible(false);
    this.dots = Array.from({ length: 2 * DOTS }, () =>
      add.image(0, 0, "aim").setDepth(OVER).setVisible(false),
    );
    this.snow = add.image(0, 0, FALLS[0]).setOrigin(0.5, 1).setVisible(false);
    this.flurry = add
      .particles(0, 0, "flake", {
        emitting: false,
        maxAliveParticles: 80,
        lifespan: { min: 250, max: 600 },
        speedX: { min: -50, max: 50 },
        speedY: { min: -70, max: 10 },
        gravityY: 120,
        tint: [0xeef4f8, 0xa9bcd6],
      })
      .setDepth(1e5 - 25);
  }

  draw(n: Night, time: number, top: number) {
    const stopped = n.asleep || n.won;
    this.roll(n, top, stopped);
    const { avalanche } = n.general;
    if (!avalanche) return;
    const marked = avalanche.marked && !stopped;
    const x = Math.round(avalanche.x);
    this.band.setVisible(marked).setPosition(x, Math.round(avalanche.top));
    for (let k = 0; k < this.dots.length; k++)
      this.dots[k]
        .setVisible(marked)
        .setPosition(
          x + (k % 2 ? HALF : -HALF),
          Math.round(avalanche.top + ((k >> 1) + 0.5) * (REACH / DOTS)),
        );
    const falls = avalanche.falls && !stopped;
    const y = Math.round(avalanche.front);
    this.snow
      .setVisible(falls)
      .setPosition(x, y + 4)
      .setTexture(FALLS[Math.floor(time / TUMBLE) % FALLS.length])
      .setDepth(y - top + 1);
    if (falls)
      for (let k = 0; k < FLURRY; k++)
        this.flurry.emitParticleAt(x + (((k * 47 + y) % 9) - 4) * (HALF / 4), y);
  }

  /** Each snowball at the size it has grown to, turning the way it goes. */
  private roll({ rollers }: Night, top: number, stopped: boolean) {
    const { x, y, vx, vy, life } = rollers.balls;
    for (let k = 0; k < SNOWBALLS; k++) {
      const on = life[k] > 0 && !stopped;
      this.balls[k].setVisible(on);
      if (!on) continue;
      const grown = (rollers.size(k) - SMALL) / (LARGE - SMALL);
      const size = Phaser.Math.Clamp(Math.floor(grown * SIZES), 0, SIZES - 1); // rounding puts a new one a hair under 0
      const gone = life[k] * Math.hypot(vx[k], vy[k]);
      const turn = Math.floor(gone / TURN) % TURNS;
      this.balls[k]
        .setTexture(BALLS[size * TURNS + (vx[k] < 0 ? turn : TURNS - 1 - turn)])
        .setPosition(Math.round(x[k]), Math.round(y[k] - rollers.size(k) / 2))
        .setDepth(y[k] - top + 1);
    }
  }
}
