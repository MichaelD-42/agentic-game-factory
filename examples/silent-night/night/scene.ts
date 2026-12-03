import Phaser from "phaser";
import { bake } from "./art";
import { Forest } from "./forest";
import { Prints } from "./prints";
import { Crowd } from "./crowd";
import { Treats } from "./treats";
import { Hud } from "./hud";
import { Hut } from "./hut";
import { Boss } from "./boss";
import { Shine } from "./shine";
import { joyFor } from "./gifts";
import { SAFE, night, stepNight, type Night } from "./night";
import { Controls, RADIUS } from "./stick";
import { keep, kept } from "../home/stash";
import { ELVES } from "../home/elves";
import { music } from "./music";
import { mood } from "./score";
import { play } from "./sound";
import { Speaker } from "./speaker";
import { Tension } from "./tension";

const STEP = 1 / 60; // s: the simulation's fixed step, drawn between steps on any display rate
const STRIDE = 0.14; // s per walk frame
const BOB = 1; // px the Wichtel lifts on a stride
const NOD = 0.45; // s per head position while he stands: up, down, up
const LERP = 0.12; // share of the gap the camera closes per 60 Hz frame
const AIM_Y = 8; // px above the feet the camera centres on: the Wichtel's middle
const BLINK = 0.1; // s per blink while a bump keeps him safe
const HIT = 0.15; // s the Wichtel flashes red after a bump: only him, never the whole screen
const DOZE = 700; // ms he lies asleep in the snow before the night pauses
const HIT_STOP = 0.07; // s the night freezes on a bump, so the hit lands
const BACK_X = 8; // px behind his middle the carried gift sits
const BACK_Y = 4; // px above his feet
const CHEERS = 1200; // ms the pacified General stands smiling before the win screen

export class NightScene extends Phaser.Scene {
  night!: Night;
  speaker!: Speaker; // read by tests
  private tension!: Tension;
  private controls!: Controls;
  private forest!: Forest;
  private prints!: Prints;
  private sprite!: Phaser.GameObjects.Image;
  private gift!: Phaser.GameObjects.Image;
  private shadow!: Phaser.GameObjects.Image;
  private crowd!: Crowd;
  private treats!: Treats;
  private hud!: Hud;
  private shine!: Shine;
  private hut!: Hut;
  private boss!: Boss;
  private dozing = false;
  private cheering = false; // the night is won and the win screen is on its way
  private lag = 0;
  private frozen = 0; // s of hit-stop left
  private camX = 0; // the camera's eased position; the scroll itself is rounded so every layer agrees
  private camY = 0;
  private walked = 0;
  private idle = 0;
  private freed?: string; // the elf this night's win freed, once it is saved

  constructor() {
    super("night");
  }

  get wichtel() {
    return this.night.wichtel;
  }

  /** Humbugs appear just outside the view, whatever the window's shape. */
  private ring() {
    return Math.hypot(this.cameras.main.width, this.cameras.main.height) / 2 + 16;
  }

  create() {
    bake(this, RADIUS);
    const { perks, nights } = kept();
    this.freed = undefined;
    this.night = night(Math.floor(Math.random() * 2 ** 32), this.ring(), perks, nights); // a restarted night starts fresh
    const w = this.night.wichtel;
    this.lag = this.walked = this.idle = this.frozen = 0;
    this.dozing = this.cheering = false;
    this.forest = new Forest(this, w.x, w.y);
    this.prints = new Prints(this);
    this.hut = new Hut(this, nights === 0);
    this.shadow = this.add.image(w.x, w.y, "shadow").setAlpha(0.6);
    this.gift = this.add.image(w.x, w.y, "gift").setOrigin(0.5, 1).setVisible(false);
    this.sprite = this.add.image(w.x, w.y, "wichtel-idle").setOrigin(0.5, 1);
    this.crowd = new Crowd(this);
    this.treats = new Treats(this);
    this.shine = new Shine(this);
    this.boss = new Boss(this);
    this.hud = new Hud(this, this.night.mugs);
    this.speaker = new Speaker(this);
    this.tension = new Tension();
    this.controls = new Controls(this);
    const cam = this.cameras.main;
    this.camX = w.x - cam.width / 2;
    this.camY = w.y - AIM_Y - cam.height / 2;
  }

  update(time: number, delta: number) {
    const { night: n } = this;
    const w = n.wichtel;
    this.advance(delta);
    const t = this.lag / STEP;
    const x = Phaser.Math.Linear(w.prevX, w.x, t);
    const y = Phaser.Math.Linear(w.prevY, w.y, t);
    // The camera is moved here, not by startFollow, so the snow, trees and Wichtel all draw at this
    // frame's scroll, and it aims at the feet, not the bobbing sprite.
    const cam = this.cameras.main;
    const follow = 1 - (1 - LERP) ** (delta / 16.67); // the same trail at any display rate
    this.camX = Phaser.Math.Linear(this.camX, x - cam.width / 2, follow);
    this.camY = Phaser.Math.Linear(this.camY, y - AIM_Y - cam.height / 2, follow);
    cam.setScroll(Math.round(this.camX), Math.round(this.camY));
    this.forest.follow(cam, x, y);
    this.draw(Math.round(x), Math.round(y), delta, cam.scrollY);
    this.crowd.draw(n, x, time / 1000, cam.scrollY);
    this.boss.draw(n, time / 1000, cam.scrollY);
    this.treats.draw(n.cookies, n.dropped, time / 1000, cam.scrollY);
    this.shine.draw(n, x, y, time / 1000, cam.scrollY);
    this.hut.draw(n.chimney, Math.round(x), Math.round(y), cam, time / 1000);
    this.speaker.draw();
    this.tension.step(n, delta / 1000);
    music(mood(n), this.tension.notch, this.tension.relieved);
    this.hud.crumbs(n.crumbs);
    this.hud.clock(n.clock);
    this.hud.deliveries(n.chimney.delivered);
    this.hud.joy(n.joy, joyFor(n.level));
    if (!this.dozing && !this.cheering) this.end(x, y);
    if (n.offer.length > 0) this.cards();
  }

  /** Steps the night through this frame's time, and plays and shows what the steps changed. */
  private advance(delta: number) {
    const { night: n } = this;
    const { cocoa, pacified, crumbs } = n;
    const { delivered, carrying, x: hutX } = n.chimney;
    const { thrown } = n.cookies;
    const stance = n.general.state;
    this.run(delta);
    if (n.cookies.thrown > thrown) play("throw");
    if (n.pacified > pacified && !n.won) play("pacify"); // the win's jingle plays alone
    if (n.crumbs > crumbs) play("crumb");
    if (n.cocoa < cocoa) this.bumped();
    if (n.general.state !== stance) this.warn(stance === "asleep");
    if (n.chimney.x !== hutX) play("lit"); // a frame can deliver and light the next, so `lit` may not change
    if (n.chimney.delivered > delivered) {
      play("deliver");
      this.squash(0.75, 1.3); // stretched up with joy
    } else if (n.chimney.carrying && !carrying) {
      play("gift");
      this.squash(1.2, 0.85); // the gift's weight on his back
    }
  }

  /** The General's new stance sounds where it asks something of the player. */
  private warn(woke: boolean) {
    const { state } = this.night.general;
    if (woke) play("boss");
    else if (state === "telegraph" || state === "charge") play(state);
  }

  /** Runs the fixed steps this frame's time owes, none during hit-stop. */
  private run(delta: number) {
    const { night: n, controls } = this;
    controls.read();
    n.ring = this.ring();
    this.frozen = Math.max(0, this.frozen - delta / 1000);
    if (this.frozen === 0) this.lag += Math.min(delta, 250) / 1000;
    while (this.lag >= STEP) {
      stepNight(n, controls.move.x, controls.move.y, STEP);
      this.lag -= STEP;
    }
  }

  /** The night's first frame asleep or won keeps its crumbs, once however it ends, and plays its end. */
  private end(x: number, y: number) {
    const n = this.night;
    const nights = n.asleep || n.won ? keep(n.crumbs, n.won) : undefined;
    if (n.won && nights !== undefined) this.freed = ELVES[nights - 1]?.name; // a win frees the next elf, if one is left
    if (n.asleep) this.doze(x, y);
    if (n.won) this.cheer();
  }

  /** The last bump lays him in the snow; the sleepy screen follows once its shake has played. */
  private doze(x: number, y: number) {
    this.dozing = true;
    play("sleep");
    this.sprite.setVisible(false); // the sleepy scene draws him asleep, above its dim
    this.gift.setVisible(false);
    const cam = this.cameras.main;
    // The sleepy scene runs from now, so the Zzz keeps floating once the night pauses.
    this.scene.launch("sleepy", {
      x: x - cam.scrollX,
      y: y - cam.scrollY,
      facing: this.night.wichtel.facing,
    });
    this.time.delayedCall(DOZE, () => this.scene.pause());
  }

  /** The General smiles: a moment to see it, then the win screen over the paused night. */
  private cheer() {
    this.cheering = true;
    play("win");
    this.squash(0.75, 1.3);
    this.time.delayedCall(CHEERS, () => {
      this.scene.launch("won", { freed: this.freed });
      this.scene.pause();
    });
  }

  /** A full joy bar: the cards show over the night, which waits until one is taken. */
  private cards() {
    this.hud.joy(1, 1);
    play("levelUp");
    this.scene.launch("cards");
    this.scene.pause();
  }

  private bumped() {
    play("bump");
    this.cameras.main.shake(180, 0.015);
    this.frozen = HIT_STOP;
    this.squash(1.35, 0.7); // squashed by the shove
    this.hud.show(this.night.cocoa);
  }

  /** Scales the Wichtel and springs him back. */
  private squash(x: number, y: number) {
    this.tweens.killTweensOf(this.sprite); // a bump and a delivery close together would fight over the scale
    this.sprite.setScale(x, y);
    this.tweens.add({ targets: this.sprite, scaleX: 1, scaleY: 1, duration: 220, ease: "Back.easeOut" });
  }

  /** The gift on his back while he carries one, at (x, y) his feet this frame: it blinks and flashes with him. */
  private carry(x: number, y: number, hit: boolean) {
    this.gift
      .setVisible(this.night.chimney.carrying)
      .setPosition(x - this.wichtel.facing * BACK_X, y - BACK_Y)
      .setDepth(this.sprite.depth - 0.5) // behind him
      .setAlpha(this.sprite.alpha);
    if (hit) this.gift.setTint(0xff6a5a).setTintMode(Phaser.TintModes.FILL);
    else this.gift.clearTint();
  }

  private draw(x: number, y: number, delta: number, top: number) {
    if (this.dozing) return;
    const { safe } = this.night;
    const moving = this.controls.move.lengthSq() > 0;
    this.walked = moving ? this.walked + delta / 1000 : 0;
    this.idle = moving ? 0 : this.idle + delta / 1000;
    const stride = moving && Math.floor(this.walked / STRIDE) % 2 === 0;
    const nod = !moving && Math.floor(this.idle / NOD) % 2 === 1;
    const lift = stride ? BOB : 0;
    this.sprite
      .setPosition(x, y - lift)
      .setTexture(stride ? "wichtel-stride" : nod ? "wichtel-bob" : "wichtel-idle")
      .setFlipX(this.wichtel.facing < 0)
      .setAlpha(Math.floor(safe / BLINK) % 2 === 1 ? 0.35 : 1)
      .setDepth(y - top + (safe > 0 ? 1000 : 0)); // safe, he stays in sight above the crowd
    const hit = safe > SAFE - HIT;
    if (hit) this.sprite.setTint(0xff6a5a).setTintMode(Phaser.TintModes.FILL);
    else this.sprite.clearTint();
    this.carry(x, y - lift, hit);
    this.shadow.setPosition(x, y).setDepth(-1e5 + 1);
    this.prints.follow(x, y, y - top, delta);
  }
}
