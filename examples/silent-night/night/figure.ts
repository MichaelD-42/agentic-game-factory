import Phaser from "phaser";
import { Prints } from "./prints";
import { SAFE } from "./bump";
import type { Night } from "./night";
import { dunk } from "./plunge";
import { Idler, naps } from "./idler";
import { Wear } from "./wear";

const STRIDE = 0.11; // s per walk frame
const SEAT = 4; // px up he sits on the sled
const BOB = 1; // px he lifts as his feet pass
const THROW = 0.16; // s his arm stays up after a cookie
const WINK = [3.1, 0.12]; // s between two blinks as he stands, and s one lasts
export const NOD = 0.45; // s per head position while he stands: up, down, up
const BLINK = 0.1; // s per blink while a bump keeps him safe
const HIT = 0.15; // s he flashes red after a bump: only him, never the whole screen
export const BACK_X = 13; // px behind his middle the carried gift sits
export const BACK_Y = 5; // px above his feet
const HIGH = 11; // seen from the front or the back, it sits higher, peeking over his shoulders
const TAKE = 0.6; // s a taken card's icon pops over his head, then drops onto him
const OVER = 54; // px above his feet it pops up
const CAP = 34; // px above his feet it lands: his cap's tip, not his face
const FLUSH = 0xff9aa8; // his colour fresh from the sauna
const CHILL = 0xc4e0ff; // and out of the lake's water
const TURN = 0.7; // how narrow he squashes as he turns

/** Draws the Wichtel: his walk and nod, the gift on his back, his shadow and his footprints. */
export class Figure {
  private readonly scene: Phaser.Scene;
  private readonly prints: Prints;
  private readonly shadow: Phaser.GameObjects.Image;
  private readonly gift: Phaser.GameObjects.Image;
  readonly sprite: Phaser.GameObjects.Image; // read by tests
  private readonly icon: Phaser.GameObjects.Image; // the card just taken
  private taking = 0; // s left of its drop
  readonly idler: Idler; // read by tests
  readonly wear: Wear; // read by tests
  private walked = 0;
  private idle = 0;
  private bathing = false;
  private giant = false;
  private warmed = false; // whether he has had the night's mug
  private view = SIDE;
  private step = 0; // of his walk
  private thrown = 0; // cookies thrown so far
  private arm = 0; // s his arm stays up

  /** `worn`: what the hut dressed him in, of WEARS. */
  constructor(scene: Phaser.Scene, worn = 0) {
    this.scene = scene;
    this.prints = new Prints(scene);
    this.shadow = scene.add
      .image(0, 0, "shadow")
      .setAlpha(0.6)
      .setDepth(-1e5 + 1);
    this.gift = scene.add.image(0, 0, "gift").setOrigin(0.5, 1).setVisible(false);
    this.sprite = scene.add.image(0, 0, "wichtel-idle").setOrigin(0.5, 1);
    this.wear = new Wear(scene, worn);
    this.idler = new Idler(scene);
    this.icon = scene.add
      .image(0, 0, "cookie")
      .setDepth(1e5 - 5)
      .setVisible(false);
  }

  hide() {
    this.sprite.setVisible(false);
    this.wear.image.setVisible(false);
    this.gift.setVisible(false);
    this.icon.setVisible(false);
    this.idler.hide();
  }

  /** The taken card's icon pops over his head and drops onto him. */
  take(icon: string) {
    this.icon.setTexture(icon);
    this.taking = TAKE;
  }

  /** Scales him and springs him back. */
  squash(x: number, y: number) {
    this.scene.tweens.killTweensOf(this.sprite); // a bump and a delivery close together would fight over the scale
    this.sprite.setScale(x, y);
    this.scene.tweens.add({
      targets: this.sprite,
      scaleX: 1,
      scaleY: 1,
      duration: 220,
      ease: "Back.easeOut",
    });
  }

  /** (x, y) is where his feet are drawn this frame. */
  draw(n: Night, x: number, y: number, moving: boolean, delta: number) {
    const { safe } = n;
    if (n.sled.riding > 0 || n.romp.flies) moving = false; // he sits, or sails through the air
    this.grow(n.romp.giant);
    this.bathe(n);
    if (this.bathing || n.sled.riding + n.romp.left > 0) this.idle = 0; // no nap in there, on the sled or with a toy
    const depth = y - this.scene.cameras.main.scrollY;
    const view = moving ? this.look(n) : SIDE;
    this.view = view;
    const left = view === SIDE && n.wichtel.facing < 0;
    if (this.sprite.flipX !== left && !this.scene.tweens.isTweening(this.sprite)) this.squash(TURN, 1.1);
    const pose = this.pose(n, moving, delta / 1000);
    const lift = this.lift(n, moving);
    this.sprite
      .setPosition(x, y - lift)
      .setTexture(this.giant ? GIANTS[pose] : pose)
      .setFlipX(left)
      .setDepth(depth + (safe > 0 ? 1000 : 0)); // safe, he stays in sight above the crowd
    const hit = this.shade(n);
    dunk(this.sprite, n.cracks);
    this.wear.draw(this.sprite);
    this.carry(n, x, y - lift, hit);
    this.idler.draw(this.idle, x, y, n.wichtel.facing, y - depth);
    this.shadow.setPosition(x, y);
    this.taking = Math.max(0, this.taking - delta / 1000);
    const t = 1 - this.taking / TAKE;
    this.icon.setVisible(this.taking > 0).setPosition(x, Math.round(y - OVER + t ** 4 * (OVER - CAP)));
    this.prints.follow(x, y, depth, delta);
  }

  /** px his boots are over the snow. */
  private lift({ sled, romp }: Night, moving: boolean) {
    if (sled.riding > 0) return SEAT;
    if (romp.flies) return Math.round(romp.up);
    return moving && this.step % 2 === 1 ? BOB : 0;
  }

  /** The giant cocoa makes him pop up, and shrink again. */
  private grow(giant: boolean) {
    if (giant !== this.giant) this.squash(giant ? 0.4 : 2, giant ? 0.4 : 2);
    this.giant = giant;
  }

  /** Red as he is hit, pink from the sauna, blinking while safe but not on the sled or with a toy; returns whether he is hit. */
  private shade({ safe, sauna, sled, cracks, romp }: Night) {
    const hit = safe > SAFE - HIT;
    this.sprite.setAlpha(
      sled.riding + romp.left + romp.after + cracks.bath + sauna.inside === 0 &&
        Math.floor(safe / BLINK) % 2 === 1
        ? 0.35
        : 1,
    );
    if (hit) this.sprite.setTint(0xa02018).setTintMode(Phaser.TintModes.ADD);
    else if (cracks.bath + cracks.cold > 0) this.sprite.setTint(CHILL).setTintMode(Phaser.TintModes.MULTIPLY);
    else if (sauna.pink > 0) this.sprite.setTint(FLUSH).setTintMode(Phaser.TintModes.MULTIPLY);
    else this.sprite.clearTint();
    return hit;
  }

  /** In the sauna nobody sees him, at the cocoa stand all do; he comes away with a mug. */
  private bathe({ sauna }: Night) {
    this.bathing = sauna.inside > 0;
    const warmed = sauna.used && !this.bathing;
    if (warmed && !this.warmed) {
      this.take("mug");
      this.squash(0.75, 1.3);
    }
    this.warmed = warmed;
    this.sprite.setVisible(!this.bathing);
    this.shadow.setVisible(!this.bathing);
  }

  /** The gift on his back while he carries one: it blinks and flashes with him. */
  private carry(n: Night, x: number, y: number, hit: boolean) {
    const size = this.giant ? 2.5 : 1; // as paint/night.ts paints him
    this.gift
      .setVisible(n.chimney.carrying && n.chimney.tossed === 0 && !this.bathing)
      .setPosition(
        this.view === SIDE ? x - n.wichtel.facing * BACK_X * size : x,
        y - Math.round((this.view === SIDE ? BACK_Y : HIGH) * size),
      )
      .setTexture(this.giant ? "gift-giant" : "gift")
      .setDepth(this.sprite.depth + (this.view === BACK ? 0.5 : -0.5)) // on his back: before him only as he walks away
      .setAlpha(this.sprite.alpha);
    if (hit) this.gift.setTint(0xa02018).setTintMode(Phaser.TintModes.ADD);
    else this.gift.clearTint();
  }

  /** Whether he is seen from the side, the front or the back: as he walks. */
  private look({ wichtel: w }: Night) {
    if (Math.abs(w.vy) <= Math.abs(w.vx) * STEEP) return SIDE;
    return w.vy > 0 ? FRONT : BACK;
  }

  /** His texture this frame: walking, bent under the present or throwing, or standing with a nodding head. */
  private pose({ cookies, chimney }: Night, moving: boolean, dt: number) {
    this.walked = moving ? this.walked + dt : 0;
    this.idle = moving ? 0 : this.idle + dt;
    this.arm = cookies.thrown > this.thrown ? THROW : Math.max(0, this.arm - dt);
    this.thrown = cookies.thrown;
    this.step = Math.floor(this.walked / STRIDE) % STEPS;
    if (moving) return WALKS[this.view][this.arm > 0 ? THROWING : chimney.carrying ? CARRYING : 0][this.step];
    if (this.arm > 0) return "wichtel-throw";
    if (naps(this.idle)) return "wichtel-idle";
    if (this.idle % WINK[0] > WINK[0] - WINK[1]) return "wichtel-blink";
    return Math.floor(this.idle / NOD) % 2 === 1 ? "wichtel-bob" : "wichtel-idle";
  }
}

const STEPS = 4;
const STEEP = 1.2; // how much steeper than across he walks before he turns his face or back to us: diagonals stay sideways
const [SIDE, FRONT, BACK] = [0, 1, 2];
const [THROWING, CARRYING] = [1, 2];
/** His walk's textures by view, what he does, and step: made once. */
const WALKS = ["side", "front", "back"].map((view) =>
  ["", "-throw", "-carry"].map((act) =>
    Array.from({ length: STEPS }, (_, k) => `wichtel-${view}-${k}${act}`),
  ),
);
/** The giant's texture for each of his own; he throws and blinks as he stands or walks. */
const GIANTS: Record<string, string> = Object.fromEntries<string>([
  ...["idle", "bob", "blink", "throw"].map((pose) => [`wichtel-${pose}`, "wichtel-giant"] as const),
  ...WALKS.flatMap(([plain, thrown, carried]) =>
    plain.flatMap((key, k) => {
      const big = key.replace("wichtel-", "wichtel-giant-");
      return [[key, big] as const, [thrown[k], big] as const, [carried[k], `${big}-carry`] as const];
    }),
  ),
]);
