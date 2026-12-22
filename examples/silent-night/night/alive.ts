import Phaser from "phaser";
import { kindOf, moves } from "./scenery";

const TOUCH = 8; // px beside a fir's trunk he brushes past it
const SHAKE = 0.5; // s it shakes then
const SHAKES = 14; // swings a second
const FALL = 7; // flakes that fall off it
const GUST = 0.9; // radians a second the wind's waves pass
const WAVE = 0.012; // radians a px: how far apart they are
const CALM_AIR = 0.75; // of a wave's height a fir stands still below
const FLICKER = 9; // frames a second of a flame
const SWING = 2.2; // of a banner, a lantern and a penguin
const RATE: Record<string, number> = {
  campfire: FLICKER,
  brazier: FLICKER,
  candles: FLICKER,
  banner: SWING,
  lamp: SWING,
  fishrack: SWING,
  branch: SWING,
  candlestump: FLICKER,
  hollow: SWING, // its eyes blink
  roaster: FLICKER,
  bulbpole: SWING,
  sheep: 1.2, // it nods
  lift: 1.4,
  gate: 5,
  marmot: 0.8, // up, and down again
  ibex: 3, // it chews
  rescuer: 6, // its tail
};
const TURNS: Record<string, number> = { ferris: 3, pyramid: 5, organ: 6 }; // frames a second of what goes round
const WADDLE = 7; // px a penguin waddles each way: it stays off the ice
const SHY = 46; // px from him a hare hops off and a seal dives
const BRAVE = 90; // px away the seal comes up again
const HOP = 0.3; // s of a hare's hop
const LEAP = 110; // px/s it covers: faster than he walks
const HIGH = 7; // px it rises
const DIVE = 0.35; // s a seal takes to go under
const GREETS = 60; // px from him a snowman lifts its hat
const CHASE = [9, 6]; // s of the fox's day, and how long of it he runs after his tail
const SPIN = 9; // radians a second
const CATCH = [8, 4.5, 5.4, 6.4]; // s of a penguin's fishing, and when the float dips, the fish leaps and he holds it up
const PUFFS = 24; // smoke over the cottages in view
const EACH = 3; // puffs to a chimney
const FLUE = 14; // px beside a cottage's middle its chimney stands
const RISE = 16; // px its smoke climbs
const SWINGS = [0, 1, 0, 2]; // the order its frames play in
const beat = (t: number) => SWINGS[Math.floor(t) % 4];

/** What in the background moves by itself or shies from the Wichtel: firs in the wind, flames, banners, lanterns, penguins, hares, seals
 * and the cottages' smoke. Looks only. */
export class Alive {
  readonly dx: Float64Array; // px each prop has gone from where it was planted: the hares' hops
  readonly dy: Float64Array;
  hatless = -1; // the snowman whose hat a snowball knocked off
  private readonly frames: (string[] | undefined)[]; // each prop's textures, if it moves
  private readonly kind: string[];
  private readonly busy: Float64Array; // s left of a fir's shake or a hare's hop, or how far a seal is under
  private readonly vx: Float64Array; // a hare's way, or whether he still touches a fir
  private readonly vy: Float64Array;
  private readonly flakes: Phaser.GameObjects.Particles.ParticleEmitter;
  private readonly puffs: Phaser.GameObjects.Image[] = [];
  private smoking = 0;
  private last = 0;
  private dt = 0;

  constructor(scene: Phaser.Scene, props: readonly Phaser.GameObjects.Image[]) {
    const row = () => new Float64Array(props.length);
    [this.dx, this.dy, this.busy, this.vx, this.vy] = [row(), row(), row(), row(), row()];
    this.frames = props.map(({ texture: { key } }) =>
      moves(key) ? [key, `${key}~1`, `${key}~2`, `${key}~3`] : undefined,
    );
    this.kind = props.map(({ texture: { key } }) => (/^(fir|sapling)/.test(key) ? "fir" : kindOf(key)));
    for (let k = 0; k < PUFFS; k++) this.puffs.push(scene.add.image(0, 0, "smoke").setVisible(false));
    this.flakes = scene.add
      .particles(0, 0, "flake", {
        lifespan: 700,
        speedX: { min: -14, max: 14 },
        speedY: { min: 4, max: 22 },
        gravityY: 60,
        alpha: { start: 1, end: 0 },
        maxAliveParticles: 60,
        emitting: false,
      })
      .setDepth(1e5 - 20);
  }

  /** The frame's start: how long since the last. */
  begin(time: number) {
    this.dt = Math.min(0.1, time - this.last);
    this.last = time;
    this.smoking = 0;
  }

  /** Moves prop `i`, its image already placed, the Wichtel at (wx, wy). */
  stir(i: number, image: Phaser.GameObjects.Image, wx: number, wy: number, time: number) {
    const rate = RATE[this.kind[i]] as number | undefined;
    if (rate) return this.show(i, image, beat(time * rate + i));
    const turns = TURNS[this.kind[i]] as number | undefined;
    if (turns) return this.show(i, image, Math.floor(time * turns + i) % 3);
    switch (this.kind[i]) {
      case "fir":
        return this.sway(i, image, wx, wy, time);
      case "penguin":
        return this.waddle(i, image, time);
      case "angler":
        return this.fish(i, image, time);
      case "hare":
        return this.hop(i, image, wx, wy);
      case "seal":
        return this.dive(i, image, wx, wy);
      case "fox":
        return this.chase(i, image, time);
      case "snowman":
        this.show(i, image, i === this.hatless ? 2 : Number(Math.hypot(image.x - wx, image.y - wy) < GREETS));
        return void image.setFlipX(wx < image.x); // it looks at him
      case "cottage":
        return this.smoke(i, image, time);
    }
  }

  /** The smoke no cottage needs goes out. */
  done() {
    for (let k = this.smoking; k < PUFFS; k++) this.puffs[k].setVisible(false);
  }

  private show(i: number, image: Phaser.GameObjects.Image, frame: number) {
    const key = this.frames[i]![frame];
    if (image.texture.key !== key) image.setTexture(key);
  }

  /** A fir leans as a gust passes, and shakes its snow off as he brushes past. */
  private sway(i: number, image: Phaser.GameObjects.Image, wx: number, wy: number, time: number) {
    const touched = Math.abs(image.x - wx) < TOUCH && Math.abs(image.y - wy) < TOUCH;
    if (touched && this.vx[i] === 0 && image.visible) {
      this.busy[i] = SHAKE;
      if (!this.frames[i]![0].endsWith("bare"))
        this.flakes.explode(FALL, image.x, image.y - image.height * 0.6);
    }
    this.vx[i] = Number(touched);
    this.busy[i] = Math.max(0, this.busy[i] - this.dt);
    let side = Math.sin(time * GUST - image.x * WAVE) > CALM_AIR ? 1 : 0;
    if (this.busy[i] > 0) side = Math.floor(this.busy[i] * SHAKES) % 2 === 0 ? 1 : -1;
    if (image.flipX) side = -side;
    this.show(i, image, side < 0 ? 2 : side);
  }

  private waddle(i: number, image: Phaser.GameObjects.Image, time: number) {
    const t = time * 0.5 + i;
    image.setX(image.x + Math.round(Math.sin(t) * WADDLE)).setFlipX(Math.cos(t) > 0);
    this.show(i, image, beat(time * SWING + i));
  }

  /** A penguin waits at his hole, the float dips, a fish leaps and he holds it up. */
  private fish(i: number, image: Phaser.GameObjects.Image, time: number) {
    const t = (time + i * 1.7) % CATCH[0];
    const [, dips, leaps, up] = CATCH;
    if (t < leaps) return this.show(i, image, t < dips ? 0 : Math.floor(t * 8) % 2);
    this.show(i, image, t < up ? 2 : 3);
  }

  private hop(i: number, image: Phaser.GameObjects.Image, wx: number, wy: number) {
    const away = Math.hypot(image.x - wx, image.y - wy) || 1;
    if (this.busy[i] <= 0) {
      if (away > SHY || !image.visible) return;
      this.busy[i] = HOP;
      this.vx[i] = ((image.x - wx) / away) * LEAP;
      this.vy[i] = ((image.y - wy) / away) * LEAP;
      image.setFlipX(this.vx[i] < 0);
    }
    this.busy[i] -= this.dt;
    this.dx[i] += this.vx[i] * this.dt;
    this.dy[i] += this.vy[i] * this.dt;
    image.setY(image.y - Math.round(Math.sin(Math.max(0, this.busy[i] / HOP) * Math.PI) * HIGH));
  }

  private dive(i: number, image: Phaser.GameObjects.Image, wx: number, wy: number) {
    const away = Math.hypot(image.x - wx, image.y - wy);
    if (away < SHY) this.vx[i] = 1;
    else if (away > BRAVE) this.vx[i] = -1;
    this.busy[i] = Phaser.Math.Clamp(this.busy[i] + (this.vx[i] * this.dt) / DIVE, 0, 1);
    this.show(i, image, Math.round(this.busy[i] * 3));
  }

  /** The fox runs after his own tail, round and round, then sits down. */
  private chase(i: number, image: Phaser.GameObjects.Image, time: number) {
    if ((time + i) % CHASE[0] > CHASE[1]) return this.show(i, image, 2);
    const turn = time * SPIN;
    image
      .setPosition(image.x + Math.round(Math.cos(turn) * 6), image.y + Math.round(Math.sin(turn) * 3))
      .setFlipX(Math.sin(turn) > 0);
    this.show(i, image, Math.floor(time * 8) % 2);
  }

  private smoke(
    i: number,
    { x, y, depth, alpha, visible, flipX, height }: Phaser.GameObjects.Image,
    time: number,
  ) {
    if (!visible || this.smoking > PUFFS - EACH) return;
    for (let k = 0; k < EACH; k++) {
      const t = (time * 0.35 + i * 0.37 + k / EACH) % 1;
      this.puffs[this.smoking++]
        .setVisible(true)
        .setPosition(
          Math.round(x + (flipX ? -FLUE : FLUE) + Math.sin(t * 5 + i) * 2),
          Math.round(y - height - t * RISE),
        )
        .setDepth(depth + 0.1)
        .setAlpha(alpha * (1 - t));
    }
  }
}
