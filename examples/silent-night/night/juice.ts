import Phaser from "phaser";
import { hotkey, recall, remember } from "./settings";

const SHAKE_KEY = "silent-night-shake";
const GLITTER = [0xf472b6, 0xeef4f8]; // pink and white: yellow is loot (roast, 2026-12-03)
const RIM = 10; // px from a burst's middle its sparks start, so they never cover who they celebrate
const ALIVE = 300; // glitter in the air at once
const FLAKES = 256; // px: the falling snow's texture, repeated over the view
const FALL = [18, 34]; // px/s each layer of snow falls, far then near
const DRIFT = 6; // px the snow sways

// On unless the player switched it off, or the system asks for less motion.
let shaking = recall(SHAKE_KEY) ?? !matchMedia("(prefers-reduced-motion: reduce)").matches;

export const shakes = () => shaking;

/** V or the shake icon switches camera shake off and on, and the choice survives a reload. */
export function toggleShake() {
  shaking = !shaking;
  remember(SHAKE_KEY, shaking);
}
hotkey("KeyV", toggleShake);

/** Glitter bursts from one pool, falling snow, and camera shake. */
export class Juice {
  private readonly glitter: Phaser.GameObjects.Particles.ParticleEmitter;
  private readonly snow: Phaser.GameObjects.TileSprite[];
  private span = 1; // s the running shake lasts
  private size = 0; // px it starts at
  private left = 0; // s left of it
  shakeX = 0; // px the view is off this frame
  shakeY = 0;

  constructor(scene: Phaser.Scene) {
    this.glitter = scene.add
      .particles(0, 0, "spark", {
        emitting: false,
        maxAliveParticles: ALIVE,
        lifespan: { min: 300, max: 600 },
        speed: { min: 20, max: 90 },
        gravityY: 60,
        tint: GLITTER,
        alpha: { start: 1, end: 0, ease: "Quad.easeIn" },
        emitCallback: (p: Phaser.GameObjects.Particles.Particle) => {
          const speed = Math.hypot(p.velocityX, p.velocityY) || 1;
          p.x += (p.velocityX / speed) * RIM;
          p.y += (p.velocityY / speed) * RIM;
        },
      })
      .setDepth(1e5 - 4);
    this.snow = FALL.map((_, i) =>
      scene.add
        .tileSprite(0, 0, 1, 1, "flakes")
        .setOrigin(0)
        .setScrollFactor(0)
        .setAlpha(i === 0 ? 0.45 : 0.8)
        .setDepth(1e5 - 3),
    );
  }

  /** How fast the glitter flies, 1 at full speed. */
  pace(pace: number) {
    this.glitter.timeScale = pace;
  }

  burst(x: number, y: number, count: number) {
    this.glitter.explode(count, x, y);
  }

  /** One spark over something worth fetching. */
  glint(x: number, y: number) {
    this.glitter.emitParticleAt(x, y, 1);
  }

  /** Shakes the world by up to `px` for `s` seconds, easing out: the bigger the moment, the more. */
  shake(s: number, px: number) {
    if (px < (this.size * this.left) / this.span) return; // a bigger one still runs
    this.span = this.left = s;
    this.size = px;
  }

  /** This frame's shake, added to the camera's scroll: a Phaser camera shake would throw the HUD off the screen too. */
  step(dt: number) {
    this.left = Math.max(0, this.left - dt);
    const reach = shaking ? (this.size * this.left) / this.span : 0;
    this.shakeX = Math.round((Math.random() * 2 - 1) * reach);
    this.shakeY = Math.round((Math.random() * 2 - 1) * reach);
  }

  /** The snow falls through the world, not over the lens: it moves with the camera. */
  draw(cam: Phaser.Cameras.Scene2D.Camera, time: number) {
    for (let i = 0; i < this.snow.length; i++) {
      const layer = this.snow[i];
      if (layer.width !== cam.width || layer.height !== cam.height) layer.setSize(cam.width, cam.height);
      layer.setTilePosition(
        Math.round(cam.scrollX + Math.sin(time * 0.6 + i) * DRIFT + (i * FLAKES) / 2),
        Math.round(cam.scrollY - time * FALL[i]),
      );
    }
  }
}
