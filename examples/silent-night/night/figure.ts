import Phaser from "phaser";
import { Prints } from "./prints";
import { SAFE } from "./bump";
import type { Night } from "./night";
import { Idler, naps } from "./idler";

const STRIDE = 0.14; // s per walk frame
const BOB = 1; // px he lifts on a stride
export const NOD = 0.45; // s per head position while he stands: up, down, up
const BLINK = 0.1; // s per blink while a bump keeps him safe
const HIT = 0.15; // s he flashes red after a bump: only him, never the whole screen
export const BACK_X = 8; // px behind his middle the carried gift sits
export const BACK_Y = 4; // px above his feet
const TAKE = 0.6; // s a taken card's icon pops over his head, then drops onto him
const OVER = 40; // px above his feet it pops up
const CAP = 24; // px above his feet it lands: his cap's tip, not his face
const TURN = 0.7; // how narrow he squashes as he turns

/** Draws the Wichtel: his walk and nod, the gift on his back, his shadow and his footprints. */
export class Figure {
  private readonly scene: Phaser.Scene;
  private readonly prints: Prints;
  private readonly shadow: Phaser.GameObjects.Image;
  private readonly gift: Phaser.GameObjects.Image;
  private readonly sprite: Phaser.GameObjects.Image;
  private readonly icon: Phaser.GameObjects.Image; // the card just taken
  private taking = 0; // s left of its drop
  readonly idler: Idler; // read by tests
  private walked = 0;
  private idle = 0;

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
    this.prints = new Prints(scene);
    this.shadow = scene.add
      .image(0, 0, "shadow")
      .setAlpha(0.6)
      .setDepth(-1e5 + 1);
    this.gift = scene.add.image(0, 0, "gift").setOrigin(0.5, 1).setVisible(false);
    this.sprite = scene.add.image(0, 0, "wichtel-idle").setOrigin(0.5, 1);
    this.idler = new Idler(scene);
    this.icon = scene.add
      .image(0, 0, "cookie")
      .setDepth(1e5 - 5)
      .setVisible(false);
  }

  hide() {
    this.sprite.setVisible(false);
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
    const depth = y - this.scene.cameras.main.scrollY;
    const left = n.wichtel.facing < 0;
    if (this.sprite.flipX !== left && !this.scene.tweens.isTweening(this.sprite)) this.squash(TURN, 1.1);
    const pose = this.pose(moving, delta / 1000);
    const lift = pose === "wichtel-stride" ? BOB : 0;
    this.sprite
      .setPosition(x, y - lift)
      .setTexture(pose)
      .setFlipX(left)
      .setAlpha(Math.floor(safe / BLINK) % 2 === 1 ? 0.35 : 1)
      .setDepth(depth + (safe > 0 ? 1000 : 0)); // safe, he stays in sight above the crowd
    const hit = safe > SAFE - HIT;
    if (hit) this.sprite.setTint(0xff6a5a).setTintMode(Phaser.TintModes.FILL);
    else this.sprite.clearTint();
    this.carry(n, x, y - lift, hit);
    this.idler.draw(this.idle, x, y, n.wichtel.facing, y - depth);
    this.shadow.setPosition(x, y);
    this.taking = Math.max(0, this.taking - delta / 1000);
    const t = 1 - this.taking / TAKE;
    this.icon.setVisible(this.taking > 0).setPosition(x, Math.round(y - OVER + t ** 4 * (OVER - CAP)));
    this.prints.follow(x, y, depth, delta);
  }

  /** The gift on his back while he carries one: it blinks and flashes with him. */
  private carry(n: Night, x: number, y: number, hit: boolean) {
    this.gift
      .setVisible(n.chimney.carrying && n.chimney.tossed === 0)
      .setPosition(x - n.wichtel.facing * BACK_X, y - BACK_Y)
      .setDepth(this.sprite.depth - 0.5) // behind him
      .setAlpha(this.sprite.alpha);
    if (hit) this.gift.setTint(0xff6a5a).setTintMode(Phaser.TintModes.FILL);
    else this.gift.clearTint();
  }

  /** His texture this frame: striding, or standing with a nodding head. */
  private pose(moving: boolean, dt: number) {
    this.walked = moving ? this.walked + dt : 0;
    this.idle = moving ? 0 : this.idle + dt;
    if (moving) return Math.floor(this.walked / STRIDE) % 2 === 0 ? "wichtel-stride" : "wichtel-idle";
    return !naps(this.idle) && Math.floor(this.idle / NOD) % 2 === 1 ? "wichtel-bob" : "wichtel-idle";
  }
}
