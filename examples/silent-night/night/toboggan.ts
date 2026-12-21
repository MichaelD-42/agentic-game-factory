import type Phaser from "phaser";
import { t } from "../lang";
import { hang } from "./hud";
import type { Night } from "./night";
import { STYLE } from "./sleepy";
import { play } from "./sound";

const OVER = 16; // px above its foot the sign hangs
const SPRAY = 3; // flakes a frame off its runners

/** Draws the night's sled: waiting under its sign, then beneath him with the snow spraying. */
export class Toboggan {
  readonly sled: Phaser.GameObjects.Image; // read by tests
  private readonly sign: Phaser.GameObjects.Text;
  private readonly spray: Phaser.GameObjects.Particles.ParticleEmitter;
  private was = false;

  constructor(scene: Phaser.Scene) {
    this.sled = scene.add.image(0, 0, "sled-0").setOrigin(0.5, 1).setVisible(false);
    this.sign = scene.add
      .text(0, 0, t("Sled ride!"), {
        ...STYLE,
        color: "#fde68a",
        backgroundColor: "#0b1118",
        padding: { x: 3, y: 3 },
      })
      .setOrigin(0.5, 1)
      .setDepth(1e5 - 2)
      .setVisible(false);
    this.spray = scene.add
      .particles(0, 0, "flake", {
        lifespan: 450,
        speedX: { min: -40, max: 40 },
        speedY: { min: -60, max: -10 },
        gravityY: 180,
        alpha: { start: 1, end: 0 },
        maxAliveParticles: 90,
        emitting: false,
      })
      .setDepth(1e5 - 20);
  }

  /** (wx, wy) is where the Wichtel is drawn this frame. */
  draw({ sled: s }: Night, wx: number, wy: number, top: number, time: number) {
    const rides = s.riding > 0;
    const x = rides ? wx : Math.round(s.x);
    const y = rides ? wy + 2 : Math.round(s.y);
    this.sled
      .setVisible(rides || s.stands)
      .setPosition(x, y)
      .setFlipX(rides && Math.cos(s.angle) < 0)
      .setDepth(y - top + (rides ? 1000 : 0)); // with him, above the crowd
    this.sign.setVisible(s.stands);
    hang(this.sign, x, y, OVER + Math.round(Math.sin(time * 4) + 1), top);
    if (rides) this.spray.explode(SPRAY, wx, wy);
    if (rides && !this.was) play("sled");
    this.was = rides;
  }
}
