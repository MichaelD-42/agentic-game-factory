import type Phaser from "phaser";
import { t } from "../lang";
import { hang } from "./hud";
import type { Juice } from "./juice";
import type { Night } from "./night";
import { BALL, BOUNCE, LASTS } from "./romp";
import { STYLE } from "./sleepy";
import { play } from "./sound";

/** By kind: its picture, what its sign says, px above its foot the sign hangs, and how it sounds as he starts it. */
const TOYS = [
  { key: "bigmug", says: "Giant cocoa!", over: 46, sound: "grow" },
  { key: "bigball-2-0", says: "Giant snowball!", over: 44, sound: "sled" },
  { key: "bouncer-0", says: "Giant jump!", over: 40, sound: "boing" },
] as const;
const STRIDE = 0.32; // s between the giant's stomps
const RUMBLE = 0.45; // s between two sounds of the ball
const SIZES = [8, 13, 18, 23, 28, 34]; // px: the ball's painted radii
const BALLS = SIZES.map((_, k) => [0, 1, 2, 3].map((turn) => `bigball-${k}-${turn}`)); // texture keys, made once
const DEEP = 6; // px a grump's feet stick in the ball
const EIGHTH = Math.PI / 4;
const DUST = 14; // flakes a stomp throws up, a landing four times as many

/** Draws the night's three toys, waiting under their signs and as he plays with them. */
export class Frolic {
  readonly toy: Phaser.GameObjects.Image; // read by tests
  readonly ball: Phaser.GameObjects.Image; // read by tests
  private readonly sign: Phaser.GameObjects.Text;
  private readonly shade: Phaser.GameObjects.Image;
  private readonly dust: Phaser.GameObjects.Particles.ParticleEmitter;
  private readonly juice: Juice;
  private was = false;
  private landings = 0;
  private beat = 0; // when the next stomp or rumble comes

  constructor(scene: Phaser.Scene, juice: Juice) {
    this.juice = juice;
    this.toy = scene.add.image(0, 0, "bigmug").setOrigin(0.5, 1).setVisible(false);
    this.ball = scene.add.image(0, 0, "bigball-0-0").setVisible(false);
    this.shade = scene.add
      .image(0, 0, "shadow-big")
      .setAlpha(0.6)
      .setDepth(-1e5 + 1)
      .setVisible(false);
    this.sign = scene.add
      .text(0, 0, "", {
        ...STYLE,
        color: "#fde68a",
        backgroundColor: "#0b1118",
        padding: { x: 3, y: 3 },
      })
      .setOrigin(0.5, 1)
      .setDepth(1e5 - 2)
      .setVisible(false);
    this.dust = scene.add
      .particles(0, 0, "flake", {
        lifespan: 500,
        speedX: { min: -90, max: 90 },
        speedY: { min: -70, max: -10 },
        gravityY: 200,
        alpha: { start: 1, end: 0 },
        maxAliveParticles: 120,
        emitting: false,
      })
      .setDepth(1e5 - 20);
  }

  draw(n: Night, images: readonly Phaser.GameObjects.Image[], time: number, top: number) {
    const { romp: r, wichtel: w } = n;
    const playing = r.left > 0;
    if (playing && !this.was) {
      play(TOYS[r.kind].sound);
      this.beat = time + STRIDE;
    }
    this.was = playing;
    this.wait(n, top);
    if (playing && time >= this.beat) this.pound(n, time);
    this.roll(n, images, top);
    if (r.landings > this.landings)
      this.land(r.kind === BALL ? r.ballX : w.x, r.kind === BALL ? r.ballY : w.y);
    this.landings = r.landings;
  }

  /** The toy under its sign; the present stays until he is down again, its lid pressed as he leaves it. */
  private wait({ romp: r, clock }: Night, top: number) {
    const { key, says, over } = TOYS[r.kind];
    const x = Math.round(r.x);
    const y = Math.round(r.y);
    const pressed = r.flies && r.left > LASTS[BOUNCE] - 0.12;
    this.toy
      .setTexture(pressed ? "bouncer-1" : key)
      .setVisible(r.stands || r.flies)
      .setPosition(x, y)
      .setDepth(y - top);
    this.sign.setText(t(says)).setVisible(r.stands);
    hang(this.sign, x, y, over + Math.round(Math.sin(clock * 4) + 1), top);
  }

  /** The giant's next step, or the ball's next rumble, while he walks. */
  private pound({ romp: r, wichtel: w }: Night, time: number) {
    if (r.flies || Math.hypot(w.vx, w.vy) < 1) return;
    this.beat = time + (r.giant ? STRIDE : RUMBLE);
    if (r.rolls) return play("roll");
    play("stomp");
    this.juice.shake(0.14, 3);
    this.dust.explode(DUST, w.x, w.y);
  }

  private land(x: number, y: number) {
    play("stomp");
    play("party");
    this.juice.shake(0.35, 7);
    this.juice.burst(x, y - 10, 50);
    this.dust.explode(DUST * 4, x, y);
  }

  /** The ball at its size, and the grumps in it, sticking out all round. */
  private roll({ romp: r }: Night, images: readonly Phaser.GameObjects.Image[], top: number) {
    this.ball.setVisible(r.rolls);
    this.shade.setVisible(r.rolls);
    if (!r.rolls) return;
    const [x, y] = [Math.round(r.ballX), Math.round(r.ballY)];
    let k = SIZES.length - 1;
    while (k > 0 && SIZES[k] > r.size) k--;
    const turn = ((Math.floor(r.rolled / (Math.PI / 2)) % 4) + 4) % 4;
    const up = SIZES[k] - 6; // it lies on the snow
    this.ball
      .setTexture(BALLS[k][turn])
      .setPosition(x, y - up)
      .setDepth(y - top + 2);
    this.shade.setPosition(x, y + 2);
    for (let j = 0; j < r.held; j++) {
      const a = Math.round(r.spoke(j) / EIGHTH) * EIGHTH;
      const far = SIZES[k] - DEEP;
      images[r.stuck[j]]
        .setPosition(Math.round(x + Math.cos(a) * far), Math.round(y - up + Math.sin(a) * far))
        .setRotation(a + Math.PI / 2) // his feet to its middle
        .setDepth(y - top + 1.5);
    }
  }
}
