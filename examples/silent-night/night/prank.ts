import Phaser from "phaser";
import type { Alive } from "./alive";
import { kindOf } from "./scenery";
import { play } from "./sound";

const TAP = 350; // ms at most, and
const STILL = 10; // px at most the thumb moves in a tap: more walks him
const AIM = 20; // px round a snowman's middle a tap still means it
const REACH = 150; // px within which Space finds one
const MIDDLE = 10; // px above its foot
const FLY = 0.35; // s the snowball flies
const OFF = FLY + 0.7; // s: the hat has landed beside it
const BACK = OFF + 1.6; // it has been cross long enough and puts it on again
const DONE = BACK + 0.35;
const HEAD = 15; // px above its foot the hat sits
const ASIDE = 16; // px beside it the hat lands

/** A tap on a snowman, or Space near one, throws a snowball at it: its hat flies off, it looks cross, and puts it on again. Looks only. */
export class Prank {
  thrown = 0; // read by tests
  private readonly props: readonly Phaser.GameObjects.Image[];
  private readonly alive: Alive;
  private readonly ball: Phaser.GameObjects.Image;
  private readonly hat: Phaser.GameObjects.Image;
  private readonly puffs: Phaser.GameObjects.Particles.ParticleEmitter;
  private at = -1; // the snowman thrown at
  private t = 0;
  private last = 0;
  private wx = 0; // where he stands
  private wy = 0;
  private fromX = 0;
  private fromY = 0;
  private side = 1;

  constructor(scene: Phaser.Scene, props: readonly Phaser.GameObjects.Image[], alive: Alive) {
    this.props = props;
    this.alive = alive;
    this.ball = scene.add.image(0, 0, "snowball-small").setVisible(false);
    this.hat = scene.add.image(0, 0, "snowman~3").setVisible(false);
    this.puffs = scene.add
      .particles(0, 0, "flake", {
        lifespan: 500,
        speed: { min: 15, max: 55 },
        gravityY: 90,
        alpha: { start: 1, end: 0 },
        maxAliveParticles: 30,
        emitting: false,
      })
      .setDepth(1e5 - 20);
    scene.input.on("pointerup", (p: Phaser.Input.Pointer) => {
      if (p.getDuration() < TAP && p.getDistance() < STILL) this.throwAt(p.worldX, p.worldY, AIM);
    });
    scene.input.keyboard?.on("keydown-SPACE", () => this.throwAt(this.wx, this.wy, REACH));
  }

  /** At the snowman in view nearest (x, y), if one is within `reach`. */
  private throwAt(x: number, y: number, reach: number) {
    if (this.at >= 0) return;
    let near = reach;
    this.props.forEach((image, i) => {
      if (!image.visible || kindOf(image.texture.key) !== "snowman") return;
      const d = Math.hypot(image.x - x, image.y - MIDDLE - y);
      if (d < near) [near, this.at] = [d, i];
    });
    if (this.at < 0) return;
    this.t = 0;
    this.fromX = this.wx;
    this.fromY = this.wy - MIDDLE;
    this.side = this.props[this.at].x < this.wx ? -1 : 1;
    this.thrown++;
    play("throw");
  }

  /** After the props are placed; he is at (wx, wy), `top` is the view's top edge. */
  draw(wx: number, wy: number, top: number, time: number) {
    const dt = Math.min(0.1, time - this.last);
    this.last = time;
    this.wx = wx;
    this.wy = wy;
    if (this.at < 0) return;
    const before = this.t;
    this.t += dt;
    const image = this.props[this.at];
    if (this.t > DONE || !image.visible) return this.over();
    if (before < FLY && this.t >= FLY) this.lands(image);
    this.flies(image);
    if (this.t >= FLY) this.hats(image, top);
  }

  private over() {
    this.at = this.alive.hatless = -1;
    this.ball.setVisible(false);
    this.hat.setVisible(false);
  }

  private flies({ x, y, depth }: Phaser.GameObjects.Image) {
    const k = this.t / FLY;
    this.ball
      .setVisible(k < 1)
      .setPosition(
        Math.round(Phaser.Math.Linear(this.fromX, x, k)),
        Math.round(Phaser.Math.Linear(this.fromY, y - HEAD, k) - Math.sin(k * Math.PI) * 14),
      )
      .setDepth(depth + 1000);
  }

  private lands({ x, y, texture }: Phaser.GameObjects.Image) {
    play("hit");
    this.puffs.explode(12, x, y - HEAD);
    this.hat.setTexture(`${texture.key.split("~")[0]}~3`).setVisible(true);
    this.alive.hatless = this.at;
  }

  /** Off in a somersault, down in the snow, and up onto its head again. */
  private hats({ x, y }: Phaser.GameObjects.Image, top: number) {
    const off = Math.min(1, (this.t - FLY) / (OFF - FLY));
    const back = Phaser.Math.Clamp((this.t - BACK) / (DONE - BACK), 0, 1);
    const out = back > 0 ? 1 - back : off;
    const high = back > 0 ? Math.sin(back * Math.PI) * 6 : Math.sin(off * Math.PI) * 24;
    this.hat
      .setPosition(Math.round(x + this.side * ASIDE * out), Math.round(y - HEAD * (1 - out) - 2 * out - high))
      .setAngle(back > 0 ? 0 : this.side * 360 * off)
      .setDepth(y - top + 1);
  }
}
