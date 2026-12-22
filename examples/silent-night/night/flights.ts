import Phaser from "phaser";
import { BALLS } from "./throwers";
import { BOSS_BALLS } from "./frostgrump";
import type { Lobs } from "./lobs";
import type { Night } from "./night";
import { Poofs } from "./poofs";

const LOB = 36; // px a snowball rises at the top of its arc
const MIDDLE = 14; // px above the snow it leaves the thrower's hand and lands
const BOSS = 2; // his pool
const SNOW = 12; // flakes a landing throws up

/** Draws every lobbed snowball, the snowball grumps', the ice guards' and the boss's: its shadow where it will land, and the ball in its arc. */
export class Flights {
  private readonly balls: Phaser.GameObjects.Image[][];
  private readonly shadows: Phaser.GameObjects.Image[][];
  private readonly last: Float32Array[]; // each snowball's `land` last frame, so a landing bursts once
  private now = 0; // s: this frame's time
  private readonly snow: Phaser.GameObjects.Particles.ParticleEmitter;

  private readonly poofs: Poofs;

  constructor(scene: Phaser.Scene) {
    this.poofs = new Poofs(scene, 12);
    const pools: [number, string, string][] = [
      [BALLS, "snowball-small", "shadow"],
      [BALLS, "iceball", "shadow"],
      [BOSS_BALLS, "snowball", "target"], // the boss's: a red ring as wide as the ball's reach
    ];
    this.balls = pools.map(([size, ball]) =>
      Array.from({ length: size }, () => scene.add.image(0, 0, ball).setVisible(false)),
    );
    this.shadows = pools.map(([size, , shadow]) =>
      Array.from({ length: size }, () =>
        scene.add
          .image(0, 0, shadow)
          .setDepth(-1e5 + 1)
          .setVisible(false),
      ),
    );
    this.last = pools.map(([size]) => new Float32Array(size));
    this.snow = scene.add
      .particles(0, 0, "flake", {
        emitting: false,
        maxAliveParticles: 4 * SNOW,
        lifespan: { min: 200, max: 400 },
        speed: { min: 20, max: 70 },
        gravityY: 120,
        tint: [0xeef4f8, 0xa9bcd6],
      })
      .setDepth(1e5 - 4);
  }

  draw(n: Night, time: number, top: number) {
    this.poofs.draw(time);
    this.now = time;
    this.pool(n, n.throwers.lobs, 0, top);
    this.pool(n, n.icers.lobs, 1, top);
    this.pool(n, n.general.lobs, BOSS, top);
  }

  /** Pool `p`'s snowballs: a shadow for each that is coming, a burst of snow for each that just landed. */
  private pool(n: Night, lobs: Lobs, p: number, top: number) {
    const stopped = n.asleep || n.won; // a stopped night leaves nothing hanging in the air
    for (let k = 0; k < lobs.land.length; k++) {
      const land = stopped ? 0 : lobs.land[k];
      if (this.last[p][k] > 0 && land === 0 && !stopped) {
        this.snow.explode(SNOW, lobs.toX[k], lobs.toY[k] - 2);
        this.poofs.rise(lobs.toX[k], lobs.toY[k], this.now, top);
      }
      this.last[p][k] = land;
      this.shadows[p][k].setVisible(land > 0).setPosition(Math.round(lobs.toX[k]), Math.round(lobs.toY[k]));
      if (p === BOSS) this.balls[p][k].setTexture(n.general.lump);
      this.flight(lobs, k, this.balls[p][k], land, top);
    }
  }

  /** The ball in its arc, once it has left the thrower's hand. */
  private flight(lobs: Lobs, k: number, ball: Phaser.GameObjects.Image, land: number, top: number) {
    const flying = land > 0 && land <= lobs.air;
    ball.setVisible(flying);
    if (!flying) return;
    const t = 1 - land / lobs.air;
    const y = Phaser.Math.Linear(lobs.fromY[k], lobs.toY[k], t);
    ball
      .setPosition(
        Math.round(Phaser.Math.Linear(lobs.fromX[k], lobs.toX[k], t)),
        Math.round(y - MIDDLE - Math.sin(Math.PI * t) * LOB),
      )
      .setDepth(y - top + 1);
  }
}
