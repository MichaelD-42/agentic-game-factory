import Phaser from "phaser";
import type { Night } from "./night";
import { STYLE } from "./sleepy";

const BAR = 80; // px: the General's grump bar at full, bottom centre
const UP = 19; // px from the bottom of the screen to his bar: at the top it hid him as he telegraphed from above (roast, 2026-12-04)
export const PLATE_TOP = UP + 4; // px from the bottom of the screen to its plate's top edge
const STARS_Y = 50; // px above his feet his dizzy stars circle, over his hat
const PUFFS = 40; // snow puffs a second his charge kicks up
const BESIDE = 22; // px beside him and above his feet his "!" shows, next to his hat: over it, it slid under the clock
const HAT = 30;
const STARS = 2; // glints circling his hat while he stands dizzy
const ORBIT = 13; // px out from the middle of his hat they circle
const SPIN = 4; // radians a second they circle

/** What only the General has: his named grump bar in the HUD, a "!" before every charge, stars while he stands open. */
export class Boss {
  private readonly bar: Phaser.GameObjects.Container;
  private readonly fill: Phaser.GameObjects.Rectangle;
  private readonly name: Phaser.GameObjects.Text;
  private readonly mark: Phaser.GameObjects.Text;
  private readonly stars: Phaser.GameObjects.Image[] = [];
  private readonly shout: Phaser.GameObjects.Text;
  private readonly snow: Phaser.GameObjects.Particles.ParticleEmitter; // from under his charging boots
  private puff = 0; // the last puff, counted from the scene's start
  private readonly scene: Phaser.Scene;
  private filled = -1; // px of the fill last drawn: a Rectangle resize allocates

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
    const plate = scene.add.rectangle(0, -4, 120, 19, 0x0b1118).setOrigin(0.5, 0).setStrokeStyle(1, 0x6d84a8); // or his name and bar fuse with snowy firs
    const track = scene.add.rectangle(0, 0, BAR + 2, 5, 0x10141c);
    this.fill = scene.add.rectangle(-BAR / 2, 0, BAR, 3, 0xc8423b).setOrigin(0, 0.5);
    this.name = scene.add.text(0, 4, "GRUMPY GENERAL", { ...STYLE, color: "#eef4f8" }).setOrigin(0.5, 0);
    this.bar = scene.add
      .container(0, 0, [plate, track, this.fill, this.name])
      .setScrollFactor(0)
      .setDepth(1e5);
    this.mark = scene.add
      .text(0, 0, "!", {
        ...STYLE,
        color: "#fde68a",
        backgroundColor: "#0b1118",
        padding: { x: 3, y: 3 },
      })
      .setOrigin(0.5, 1)
      .setDepth(1e5 - 5); // over every fir
    this.shout = scene.add
      .text(0, 0, "The Grumpy General wakes!", {
        ...STYLE,
        color: "#fde68a",
        backgroundColor: "#0b1118",
        padding: { x: 4, y: 4 },
      })
      .setOrigin(0.5)
      .setScrollFactor(0)
      .setDepth(1e5)
      .setAlpha(0);
    this.snow = scene.add
      .particles(0, 0, "flake", {
        emitting: false,
        maxAliveParticles: 40,
        lifespan: { min: 250, max: 500 },
        speed: { min: 10, max: 50 },
        angle: { min: 200, max: 340 },
        gravityY: 80,
        tint: [0xeef4f8, 0xa9bcd6],
      })
      .setDepth(1e5 - 5);
    for (let i = 0; i < STARS; i++) this.stars.push(scene.add.image(0, 0, "star"));
    this.hide();
  }

  draw(n: Night, time: number, top: number) {
    const { general: g, horde } = n;
    this.shout.setVisible(g.state === "march" && !n.asleep && !n.won && n.offer.length === 0); // never over his "!", the cards or the sleepy screen
    if (g.slot < 0 || !horde.grumpy(g.slot)) return this.hide();
    if (!this.bar.visible) this.wake();
    const x = Math.round(horde.x[g.slot]);
    const y = Math.round(horde.y[g.slot]);
    const { width: across, height } = this.scene.scale;
    this.bar.setVisible(true).setPosition(Math.round(across / 2), height - UP);
    const width = Math.max(1, Math.round((BAR * horde.grump[g.slot]) / horde.full[g.slot]));
    if (width !== this.filled) this.fill.setSize((this.filled = width), 3);
    this.mark.setVisible(g.state === "telegraph").setPosition(x + BESIDE, y - HAT);
    const puff = Math.floor(time * PUFFS); // by time, so a fast display kicks up no more
    if (g.state === "charge" && !n.asleep && puff !== this.puff) this.snow.emitParticleAt(x, y);
    this.puff = puff;
    for (let i = 0; i < STARS; i++) {
      const a = time * SPIN + (i * Math.PI * 2) / STARS;
      this.stars[i]
        .setVisible(g.state === "open")
        .setPosition(Math.round(x + Math.cos(a) * ORBIT), Math.round(y - STARS_Y + 2 + Math.sin(a) * 2))
        .setDepth(y - top + 0.5);
    }
  }

  /** His name pops into the HUD and a shout across the screen says he is coming. */
  private wake() {
    const { width, height } = this.scene.scale;
    const pop = { duration: 400, ease: "Back.easeOut" };
    this.scene.tweens.add({ targets: this.name, scale: { from: 2, to: 1 }, ...pop });
    this.shout.setPosition(Math.round(width / 2), Math.round(height / 3)).setAlpha(1);
    this.scene.tweens.add({ targets: this.shout, scale: { from: 0, to: 1 }, ...pop });
    this.scene.tweens.add({ targets: this.shout, alpha: 0, delay: 2000, duration: 400 });
  }

  private hide() {
    this.bar.setVisible(false);
    this.mark.setVisible(false);
    for (let i = 0; i < STARS; i++) this.stars[i].setVisible(false);
  }
}
