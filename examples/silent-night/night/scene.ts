import Phaser from "phaser";
import { bake } from "./art";
import { Forest } from "./forest";
import { Figure } from "./figure";
import { Crowd } from "./crowd";
import { Treats } from "./treats";
import { Hud } from "./hud";
import { CHIMNEY_X, CHIMNEY_Y, Hut } from "./hut";
import { Boss } from "./boss";
import { Shine } from "./shine";
import { joyFor } from "./gifts";
import { night, stepNight, type Night } from "./night";
import { Controls, RADIUS } from "./stick";
import { keep, kept } from "../home/stash";
import { Owned } from "./owned";
import { ELVES } from "../home/elves";
import { first } from "../home/nights";
import { music } from "./music";
import { openMenu } from "./pause";
import { mood } from "./score";
import { play } from "./sound";
import { SHAKER, SPEAKER, Toggle } from "./toggles";
import { finale } from "./finale";
import { Juice } from "./juice";
import { Tension } from "./tension";

const STEP = 1 / 60; // s: the simulation's fixed step, drawn between steps on any display rate
const LERP = 0.12; // share of the gap the camera closes per 60 Hz frame
const AIM_Y = 8; // px above the feet the camera centres on: the Wichtel's middle
const DOZE = 700; // ms he lies asleep in the snow before the night pauses
const HIT_STOP = 0.07; // s the night freezes on a bump, so the hit lands
const GLIDE = 0.05; // the same on a win, as it eases over to the General
const SPOT = 0.6; // share of the way from the Wichtel to him it goes, so both stay in view

export class NightScene extends Phaser.Scene {
  night!: Night;
  speaker!: Toggle; // read by tests
  private shaker!: Toggle;
  pauser!: Toggle; // read by tests
  juice!: Juice; // read by tests
  owned!: Owned; // read by tests
  private staggered = false; // this dizzy spell's first hit has landed
  private tension!: Tension;
  private controls!: Controls;
  private forest!: Forest;
  private figure!: Figure;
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
  private freed?: (typeof ELVES)[number]; // the elf this night's win freed, once it is saved
  played!: number; // which night this is, 0 for night 1, read by tests
  private fresh!: boolean; // never won before: a win counts in the nights won and frees an elf
  private tonight = 0; // the crumbs this night kept, once they are saved: the hut counts them up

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

  /** `bought`: the hut sold a perk before this night, so it shows the perks owned once; `played`: the night the map chose, else the next unwon one. */
  create({ bought = false, played }: { bought?: boolean; played?: number }) {
    bake(this, RADIUS);
    const { perks, nights } = kept();
    this.played = played ?? first(nights);
    this.fresh = this.played === nights; // a won night replays for crumbs only
    this.freed = undefined;
    this.night = night(Math.floor(Math.random() * 2 ** 32), this.ring(), perks, nights, this.played); // a restarted night starts fresh
    const w = this.night.wichtel;
    this.lag = this.frozen = 0;
    this.dozing = this.cheering = false;
    this.forest = new Forest(this, w.x, w.y, this.night.place.village);
    this.hut = new Hut(this, nights === 0);
    this.figure = new Figure(this);
    this.juice = new Juice(this);
    this.crowd = new Crowd(this, this.juice);
    this.treats = new Treats(this);
    this.shine = new Shine(this);
    this.boss = new Boss(this);
    this.hud = new Hud(this, this.night.mugs);
    this.speaker = new Toggle(this, SPEAKER);
    this.shaker = new Toggle(this, SHAKER, 1);
    this.pauser = new Toggle(this, { look: () => "pause", flip: () => openMenu(this.game) }, 2);
    this.tension = new Tension();
    this.controls = new Controls(this);
    const cam = this.cameras.main;
    this.camX = w.x - cam.width / 2;
    this.camY = w.y - AIM_Y - cam.height / 2;
    this.owned = new Owned(this, perks, this.night.pull, bought);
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
    if (!this.dozing) this.follow(x, y, delta); // asleep, he stays where the sleepy scene draws him
    this.juice.step(delta / 1000);
    cam.setScroll(Math.round(this.camX) + this.juice.shakeX, Math.round(this.camY) + this.juice.shakeY);
    this.forest.follow(cam, x, y, n);
    if (!this.dozing)
      this.figure.draw(n, Math.round(x), Math.round(y), this.controls.move.lengthSq() > 0, delta);
    this.crowd.draw(n, x, time / 1000, cam.scrollY);
    this.boss.draw(n, time / 1000, cam.scrollY);
    this.treats.draw(n.cookies, n.dropped, time / 1000, cam.scrollY);
    this.shine.draw(n, x, y, time / 1000, cam.scrollY);
    this.hut.draw(n, Math.round(x), Math.round(y), cam, time / 1000);
    this.owned.draw(Math.round(x), Math.round(y));
    this.speaker.draw();
    this.shaker.draw();
    this.pauser.draw();
    this.juice.draw(cam, time / 1000);
    this.tension.step(n, delta / 1000);
    music(mood(n), this.tension.notch, this.tension.relieved);
    this.hud.crumbs(n.crumbs);
    this.hud.clock(n.clock);
    this.hud.deliveries(n.chimney.delivered);
    this.hud.joy(n.joy, joyFor(n.level));
    if (!this.dozing && !this.cheering) this.end(x, y);
    if (n.offer.length > 0) this.cards();
  }

  /** Eases the camera after the Wichtel, or on a win towards the General. */
  private follow(x: number, y: number, delta: number) {
    const { horde, general, won } = this.night;
    const cam = this.cameras.main;
    const share = 1 - (1 - (won ? GLIDE : LERP)) ** (delta / 16.67); // the same trail at any display rate
    const toX = won ? Phaser.Math.Linear(x, horde.x[general.slot], SPOT) : x;
    const toY = won ? Phaser.Math.Linear(y, horde.y[general.slot], SPOT) : y;
    this.camX = Phaser.Math.Linear(this.camX, toX - cam.width / 2, share);
    this.camY = Phaser.Math.Linear(this.camY, toY - AIM_Y - cam.height / 2, share);
  }

  /** Steps the night through this frame's time, and plays and shows what the steps changed. */
  private advance(delta: number) {
    const { night: n } = this;
    const { cocoa, pacified, crumbs } = n;
    const { delivered, carrying, x: hutX, y: hutY } = n.chimney;
    const { thrown } = n.cookies;
    const stance = n.general.state;
    const grump = n.horde.grump[n.general.slot];
    this.run(delta);
    this.stagger(grump);
    if (n.cookies.thrown > thrown) play("throw");
    if (n.pacified > pacified && !n.won) play("pacify"); // the win's jingle plays alone
    if (n.crumbs > crumbs) play("crumb");
    if (n.cocoa < cocoa) this.bumped();
    if (n.general.state !== stance) this.warn(stance === "asleep");
    if (n.chimney.x !== hutX) play("lit"); // a frame can deliver and light the next, so `lit` may not change
    if (n.chimney.delivered > delivered) {
      play("deliver");
      this.juice.burst(hutX + CHIMNEY_X, hutY - CHIMNEY_Y, 24);
      this.figure.squash(0.75, 1.3); // stretched up with joy
    } else if (n.chimney.carrying && !carrying) {
      play("gift");
      this.figure.squash(1.2, 0.85); // the gift's weight on his back
    }
  }

  /** The first hit of each dizzy spell stops the night for a moment: on every cookie the fight would stutter. */
  private stagger(grump: number) {
    const { general, horde } = this.night;
    if (general.state !== "open") this.staggered = false;
    else if (!this.staggered && horde.grump[general.slot] < grump) {
      this.staggered = true;
      this.frozen = HIT_STOP;
    }
  }

  /** A taken card lands on him in a burst and the joy bar flashes; a mug of cocoa shows at once. */
  joy(icon: string) {
    this.figure.take(icon);
    this.hud.flash();
    this.hud.show(this.night.cocoa);
    this.juice.burst(this.wichtel.x, this.wichtel.y - AIM_Y, 30);
  }

  /** The General's new stance sounds where it asks something of the player. */
  private warn(woke: boolean) {
    const { state } = this.night.general;
    if (woke) {
      play("boss");
      this.juice.shake(0.4, 8);
    } else if (state === "telegraph" || state === "charge") play(state);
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
    if (!n.asleep && !n.won) return;
    const crumbs = n.crumbs + (n.won ? n.dropped.lying : 0); // those still flying to him count too
    const nights = keep(crumbs, n.won && this.fresh);
    this.tonight = nights === undefined ? 0 : crumbs;
    if (n.won && this.fresh && nights !== undefined) this.freed = ELVES[nights - 1]; // a first win frees the next elf, if one is left
    if (n.asleep) this.doze(x, y);
    if (n.won) this.cheer();
  }

  /** The last bump lays him in the snow; the sleepy screen follows once its shake has played. */
  private doze(x: number, y: number) {
    const { general, horde } = this.night;
    this.dozing = true;
    play("sleep");
    this.figure.hide(); // the sleepy scene draws him asleep, above its dim
    // The sleepy scene runs from now, so the Zzz keeps floating once the night pauses.
    this.scene.launch("sleepy", {
      x: x - Math.round(this.camX), // where he lies once the shake ends
      y: y - Math.round(this.camY),
      facing: this.night.wichtel.facing,
      general: general.slot < 0 ? 0 : Math.ceil((100 * horde.grump[general.slot]) / horde.full[general.slot]),
      boss: general.called,
      tonight: this.tonight,
    });
    this.time.delayedCall(DOZE, () => this.scene.pause());
  }

  /** The General smiles: a moment to see it, then the win screen over the paused night. */
  private cheer() {
    this.cheering = true;
    play("win");
    this.juice.shake(0.2, 10);
    this.figure.squash(0.75, 1.3);
    this.time.delayedCall(finale(this, this.night, this.juice, this.freed?.sprite), () => {
      this.scene.launch("won", {
        freed: this.freed?.name,
        boss: this.night.general.called,
        tonight: this.tonight,
      });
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
    const charged = this.night.bumper === this.night.general.slot;
    this.juice.shake(charged ? 0.35 : 0.2, charged ? 9 : 6);
    this.frozen = HIT_STOP;
    this.figure.squash(1.35, 0.7); // squashed by the shove
    this.hud.show(this.night.cocoa);
  }
}
