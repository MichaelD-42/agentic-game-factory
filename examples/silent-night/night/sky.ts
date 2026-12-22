import Phaser from "phaser";
import { ABREAST } from "./reindeer";
import { bakeDrowsy } from "./drowsy";
import type { Juice } from "./juice";
import { bakeLight } from "./light";
import { Moon, bakeMoon } from "./moon";
import type { Night } from "./night";

const GALE = 128; // px: the driving snow's texture, repeated over the view
const DRIVE = [340, 520]; // px/s its two layers race, far then near
const FALLS = 0.35; // share of that they sink
const WHITE = 0.16; // how white a Blizzard's throw turns the air at most: any more hid the grumps
const CALMS = 0.9; // s the white takes to clear
const AURORA_W = 256; // px: the northern lights' texture, repeated across the view
const AURORA_H = 120; // px it hangs down the screen
const BANDS = 6; // steps it fades down in, so it stays pixel art
const GLOW = 0.55; // its strength at the top
const FAINT = 0.4; // share of it over the frozen lake, where the real ones show faintly every night
const HOOVES = 0.05; // s between two hoofbeats
const DUST = 5; // puffs of snow a hoofbeat throws up behind each reindeer
const QUAKE = 2; // px the ground shakes under a herd
const FADE = 1.5; // per second the sky changes as an evolution is taken

/** What lies over the whole screen, baked once: driving snow, the northern lights and his drowsy eyes. */
export function bakeSky(scene: Phaser.Scene) {
  bakeDrowsy(scene);
  bakeMoon(scene);
  bakeLight(scene);
  const gale = scene.textures.createCanvas("gale", GALE, GALE)!;
  const snow = gale.getContext();
  snow.fillStyle = "#eef4f8";
  for (let k = 0; k < 26; k++) {
    const [x, y, long] = [(k * 47) % GALE, (k * 83) % GALE, 5 + ((k * 7) % 8)];
    for (let d = 0; d < long; d++) snow.fillRect((x + d) % GALE, (y - Math.floor(d / 3) + GALE) % GALE, 1, 1);
  }
  gale.refresh();
  const aurora = scene.textures.createCanvas("aurora", AURORA_W, AURORA_H)!;
  const light = aurora.getContext();
  for (let x = 0; x < AURORA_W; x += 2) {
    const turn = (x / AURORA_W) * Math.PI * 2; // whole waves, so it repeats without a seam
    const hem = AURORA_H * (0.52 + 0.09 * Math.sin(turn) + 0.05 * Math.sin(turn * 3));
    const ray = 0.6 + 0.4 * Math.sin(turn * 16) * Math.sin(turn * 3);
    light.fillStyle = Math.sin(turn * 2 + 1) > 0.35 ? "#f472b6" : "#7fe0a3";
    const tall = hem / BANDS;
    for (let b = 0; b < BANDS + 3; b++) {
      light.globalAlpha = ray * (b < BANDS ? (b + 1) / BANDS : 0.6 / 2 ** (b - BANDS)); // brightest near its hem, as the real ones, then gone in three steps
      light.fillRect(x, Math.round(tall * b), 2, Math.round(tall * (b + 1)) - Math.round(tall * b));
    }
  }
  aurora.refresh();
}

/** What three evolutions do to the whole screen, looks only: a Blizzard drives snow across it and whitens the air at each
 * throw, the Northern lights hang over it, and a Reindeer herd shakes the ground and throws up snow. */
export class Sky {
  readonly gale: Phaser.GameObjects.TileSprite[]; // read by tests
  readonly aurora: Phaser.GameObjects.TileSprite[]; // read by tests
  private readonly white: Phaser.GameObjects.Rectangle;
  private readonly dust: Phaser.GameObjects.Particles.ParticleEmitter;
  private readonly juice: Juice;
  readonly moon: Moon; // read by tests
  private blown = 0; // how far each sky has come up, 0 to 1
  private lit = 0;
  private veil = 0; // how white the air is, 0 to 1
  private flying = false; // an icicle flew last frame
  private beat = 0; // the gallop's last hoofbeat
  private last = 0; // s: the last frame's time

  constructor(scene: Phaser.Scene, juice: Juice) {
    this.juice = juice;
    this.moon = new Moon(scene);
    const sheet = (key: string, h: number, depth: number) =>
      scene.add.tileSprite(0, 0, 1, h, key).setOrigin(0).setScrollFactor(0).setDepth(depth).setVisible(false);
    this.aurora = [0, 1].map(() => sheet("aurora", AURORA_H, 1e5 - 4).setBlendMode(Phaser.BlendModes.ADD));
    this.gale = DRIVE.map(() => sheet("gale", 1, 1e5 - 3));
    this.white = scene.add
      .rectangle(0, 0, 1, 1, 0xeef4f8)
      .setOrigin(0)
      .setScrollFactor(0)
      .setDepth(1e5 - 3)
      .setAlpha(0);
    this.dust = scene.add
      .particles(0, 0, "puff", {
        emitting: false,
        maxAliveParticles: 240,
        lifespan: { min: 400, max: 900 },
        speed: { min: 10, max: 45 },
        angle: { min: 200, max: 340 },
        gravityY: 20,
        scale: { start: 2, end: 6 },
        tint: [0xeef4f8, 0xa9bcd6],
        alpha: { start: 0.8, end: 0 },
      })
      .setDepth(1e5 - 5);
  }

  draw(n: Night, cam: Phaser.Cameras.Scene2D.Camera, time: number) {
    const dt = Math.min(0.1, time - this.last);
    this.last = time;
    const on = !n.asleep && !n.won;
    this.blown = Phaser.Math.Clamp(this.blown + (on && n.tiers.blizzard > 0 ? dt : -dt) * FADE, 0, 1);
    const aim = on && n.tiers.lights > 0 ? 1 : on && n.place.ground === "lake" ? FAINT : 0;
    this.lit += Phaser.Math.Clamp(aim - this.lit, -dt * FADE, dt * FADE);
    this.drive(n, cam, time, dt);
    this.glow(cam, time);
    this.moon.draw(n, cam);
    this.gallop(n, time, on);
  }

  private drive(n: Night, cam: Phaser.Cameras.Scene2D.Camera, time: number, dt: number) {
    const flying = n.icicle.out[0] >= 0;
    if (flying && !this.flying && n.tiers.blizzard > 0) this.veil = 1;
    this.flying = flying;
    this.veil = Math.max(0, this.veil - dt / CALMS);
    this.white.setAlpha(WHITE * this.blown * this.veil);
    if (this.white.width !== cam.width || this.white.height !== cam.height)
      this.white.setSize(cam.width, cam.height);
    for (let k = 0; k < DRIVE.length; k++) {
      const layer = this.gale[k].setVisible(this.blown > 0).setAlpha(this.blown * (0.25 + 0.25 * this.veil));
      if (layer.width !== cam.width || layer.height !== cam.height) layer.setSize(cam.width, cam.height);
      const run = time * DRIVE[k];
      layer.setTilePosition(
        Math.round(cam.scrollX + run + k * 50),
        Math.round(cam.scrollY - run * FALLS + k * 70),
      );
    }
  }

  /** Two sheets of light drift across each other at the top of the view. */
  private glow(cam: Phaser.Cameras.Scene2D.Camera, time: number) {
    for (let k = 0; k < this.aurora.length; k++) {
      const layer = this.aurora[k].setVisible(this.lit > 0);
      if (layer.width !== cam.width) layer.setSize(cam.width, AURORA_H);
      layer
        .setAlpha(this.lit * GLOW * (0.6 + 0.4 * Math.sin(time * (0.7 + k * 0.4) + k * 2)))
        .setTilePosition(Math.round(time * (k ? -9 : 14) + k * 90 + cam.scrollX * 0.1), 0);
    }
  }

  /** Snow from under every reindeer's hooves, and the ground trembling while a herd runs. */
  private gallop(n: Night, time: number, on: boolean) {
    const { reindeer: r } = n;
    const beat = Math.floor(time / HOOVES);
    if (!on || r.out < 0 || r.halt > 0 || beat === this.beat) return;
    this.beat = beat;
    for (let k = -r.side; k <= r.side; k++) {
      const beside = k * ABREAST;
      this.dust.explode(DUST, r.x - r.dx * 8 - r.dy * beside, r.y - r.dy * 8 + r.dx * beside + 6);
    }
    if (r.side > 0) this.juice.shake(0.15, QUAKE);
  }
}
