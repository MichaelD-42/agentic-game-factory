import Phaser from "phaser";
import { CHIMNEY_Y } from "./hut";
import type { Night } from "./night";
import { painted } from "./looks";
import { kindOf } from "./scenery";

const SIZE = 128; // px: a light pool's texture, square
const RINGS = 9; // steps its light falls off in, dithered between, so it stays pixel art
const NIGHT = [0x9c, 0xaa, 0xdc]; // what the dark leaves of red, green and blue: every grump in it still shows
const DAWN = 0.8; // per second the dark lifts once the night is won
const POOLS = 48; // lights drawn at once
export const REACH = 110; // px outside the view a light still reaches in
const LANTERN = 2.5; // the Wichtel's light, in texture sizes
const WARM = 0xff9420;
const GOLD = 0xffa820;
const ALARM = 0xff3020; // a boss about to strike glows red: his warning shows from afar
const AURORA = 0x40ff90;
const LIFT = 0.6; // how far a light lifts the dark from what stands in it
const GLEAM = 0.38; // and how strongly it colours the ground: lifting alone left warm light on blue snow grey
const BOLT = 1.1; // the Christmas star's light beside the lantern
/** The props that shine, by kind: their light's colour, size and height above their feet. */
const SHINE: Record<string, [number, number, number]> = {
  lamp: [0xff9828, 1.2, 42],
  brazier: [0xff6a18, 1, 18],
  campfire: [0xff6a18, 1.1, 6],
  gingerbread: [0xff9838, 1, 14],
  oven: [0xff6a18, 1.3, 18],
  advent: [0xff9830, 0.8, 24],
  startree: [0xffd070, 0.8, 40],
  robot: [0x30c8ff, 0.7, 10],
  train: [0xff7020, 0.7, 6],
  crystals: [0x50b0ff, 0.6, 6],
  candles: [0xff9830, 0.8, 12],
  "xmas-tree": [0xff9060, 1.1, 26],
  stall: [0xff9028, 1.1, 22],
  treehouse: [0xff9828, 1.1, 30],
  glowcaps: [0x40d0e0, 0.8, 14],
  fairyring: [0x9070ff, 0.7, 4],
  branch: [0xff9080, 0.9, 32],
  candlestump: [0xff9830, 0.8, 18],
  wishwell: [0x40d0e0, 0.8, 14],
  runestone: [0x40c0e0, 0.6, 16],
  booth: [0xff9028, 1.1, 30],
  roaster: [0xff6a18, 1, 12],
  bulbpole: [0xff9080, 1, 62],
  barreltable: [0xff9830, 0.7, 30],
  pyramid: [0xff9830, 1, 30],
  ferris: [0xffa080, 1.1, 50],
  chalet: [0xff9828, 1.3, 24],
  igloo: [0xff9838, 1, 12],
  cottage: [0xffa028, 1.35, 14],
  chapel: [0xffa028, 1.35, 14],
};

/** Whether the prop `key` shines. */
export const shines = (key: string) => kindOf(key) in SHINE;

/** One colour of the dark, the `dawn` so far lifted from it. */
const lift = (c: number, dawn: number) => Math.round(NIGHT[c] + (255 - NIGHT[c]) * dawn);

/** A pool of light, bright in its middle, baked once. */
export function bakeLight(scene: Phaser.Scene) {
  const texture = scene.textures.createCanvas("pool", SIZE, SIZE)!;
  const ctx = texture.getContext();
  const image = ctx.createImageData(SIZE, SIZE);
  const half = SIZE / 2;
  for (let y = 0; y < SIZE; y++)
    for (let x = 0; x < SIZE; x++) {
      const near = Math.max(0, 1 - Math.hypot(x + 0.5 - half, y + 0.5 - half) / half);
      const ring = Math.floor(near ** 0.8 * RINGS + ((x + y) % 2) * 0.5) / RINGS;
      image.data.set([255, 255, 255, Math.round(255 * Math.min(1, ring))], (y * SIZE + x) * 4);
    }
  ctx.putImageData(image, 0, 0);
  texture.refresh();
}

/** The night's dark, multiplied onto everything that stands in it, with a pool of light added wherever something shines: his
 * lantern, the houses, the lamps and fires, what lies to be found, and a boss about to strike. Effects and the HUD lie over it. */
export class Light {
  readonly mask: Phaser.GameObjects.RenderTexture; // read by tests
  pools = 0; // drawn this frame, read by tests
  private dawn = 0;
  private last = 0;
  private left = 0;
  private top = 0;
  private readonly ground: Phaser.GameObjects.Image[] = [];
  private readonly stamp = { tint: 0xffffff, alpha: LIFT, scale: 1, blendMode: Phaser.BlendModes.ADD };
  private readonly props: { image: Phaser.GameObjects.Image; shine: [number, number, number] }[] = [];

  constructor(scene: Phaser.Scene, props: readonly Phaser.GameObjects.Image[]) {
    for (const image of props) {
      const { key } = image.texture;
      const shine = SHINE[kindOf(key)] as (typeof SHINE)[string] | undefined;
      if (shine) this.props.push({ image, shine });
    }
    for (let k = 0; k < POOLS; k++)
      this.ground.push(
        scene.add
          .image(0, 0, "pool")
          .setBlendMode(Phaser.BlendModes.ADD)
          .setAlpha(GLEAM)
          .setDepth(-1e5 - 1)
          .setVisible(false),
      );
    this.mask = scene.add
      .renderTexture(0, 0, scene.scale.width, scene.scale.height)
      .setOrigin(0)
      .setScrollFactor(0)
      .setDepth(1e5 - 8)
      .setBlendMode(Phaser.BlendModes.MULTIPLY);
    this.mask.renderMode = "all";
  }

  /** (x, y) is where the Wichtel is drawn this frame. */
  draw(n: Night, x: number, y: number, cam: Phaser.Cameras.Scene2D.Camera, time: number) {
    const { mask } = this;
    this.dawn = Phaser.Math.Clamp(this.dawn + (n.won ? (time - this.last) * DAWN : 0), 0, 1);
    this.last = time;
    if (mask.width !== cam.width || mask.height !== cam.height) mask.resize(cam.width, cam.height);
    this.left = cam.scrollX;
    this.top = cam.scrollY;
    this.pools = 0;
    mask.clear().fill((lift(0, this.dawn) << 16) | (lift(1, this.dawn) << 8) | lift(2, this.dawn));
    const flicker = 1 + 0.03 * Math.sin(time * 9) + 0.02 * Math.sin(time * 23);
    this.pool(x, y - 10, LANTERN * flicker, WARM);
    if (n.tiers.star > 0) this.pool(x, y - 30, BOLT, GOLD);
    if (n.tiers.lights > 0) this.pool(x, y - 10, LANTERN * 1.3, AURORA);
    this.goals(n, flicker);
    for (let i = 0; i < this.props.length; i++) {
      const { image, shine } = this.props[i];
      if (image.visible) this.pool(image.x, image.y - shine[2], shine[1] * flicker, shine[0]);
    }
    this.rest();
  }

  /** The ground's lights not needed this frame go out. */
  private rest() {
    for (let k = this.pools; k < POOLS; k++) this.ground[k].setVisible(false);
  }

  private goals({ chimney: c, finds: f, general: g, horde, sauna: s }: Night, flicker: number) {
    if (g.slot >= 0 && horde.grumpy(g.slot) && (g.state === "telegraph" || g.state === "charge"))
      this.pool(horde.x[g.slot], horde.y[g.slot] - painted(g.art).tall / 2, 2.4, ALARM);
    if (f.bellFor > 0) this.pool(f.bellX, f.bellY - 8, 1.2 * flicker, GOLD);
    if (f.sack) this.pool(f.sackX, f.sackY - 8, 1.2 * flicker, GOLD);
    if (s.stands) this.pool(s.x, s.y - CHIMNEY_Y / 3, 1.3 * flicker, WARM);
    if (c.lit) {
      this.pool(c.x, c.y - CHIMNEY_Y / 3, 1.7 * flicker, WARM);
      if (!c.carrying) this.pool(c.sleighX, c.sleighY - 6, 1.2, GOLD);
    }
    for (let k = 0; k < c.delivered; k++)
      this.pool(c.doneX[k], c.doneY[k] - CHIMNEY_Y / 3, 1.7 * flicker, WARM);
  }

  private pool(x: number, y: number, size: number, tint: number) {
    const vx = Math.round(x - this.left);
    const vy = Math.round(y - this.top);
    const { mask, stamp } = this;
    if (
      this.pools === POOLS ||
      vx < -REACH ||
      vy < -REACH ||
      vx > mask.width + REACH ||
      vy > mask.height + REACH
    )
      return;
    this.ground[this.pools++]
      .setVisible(true)
      .setPosition(Math.round(x), Math.round(y))
      .setScale(size)
      .setTint(tint);
    stamp.tint = tint;
    stamp.scale = size;
    mask.stamp("pool", undefined, vx, vy, stamp);
  }
}
