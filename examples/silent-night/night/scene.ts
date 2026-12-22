import Phaser from "phaser";
import { bake } from "./art";
import { Forest } from "./forest";
import { Figure } from "./figure";
import { Troupe } from "./troupe";
import { Crowd } from "./crowd";
import { Treats } from "./treats";
import { Hud } from "./hud";
import { CHIMNEY_X, CHIMNEY_Y, Hut } from "./hut";
import { Boss, warn } from "./boss";
import { Shine } from "./shine";
import { Gleam } from "./gleam";
import { Sky } from "./sky";
import { Chain } from "./chain";
import { Smiles } from "./smiles";
import { byBoss, night, stepNight, type Night } from "./night";
import { PLACES } from "./places";
import { Controls, RADIUS } from "./stick";
import { keep, kept, record } from "../home/stash";
import { Owned } from "./owned";
import { ELVES, freed } from "../home/elves";
import { first } from "../home/nights";
import { music } from "./music";
import { PAUSER } from "./pause";
import { mood } from "./score";
import { perked } from "./mugs";
import { play } from "./sound";
import { SHAKER, SPEAKER, Toggle } from "./toggles";
import { finale } from "./finale";
import { sleeper } from "./sleepy";
import { haul, mode } from "./frost";
import { Juice } from "./juice";
import { Tension } from "./tension";
import { AIM_Y, Eye } from "./eye";

const STEP = 1 / 60; // s: the simulation's fixed step, drawn between steps on any display rate
const DOZE = 700; // ms he lies asleep in the snow before the night pauses
const HIT_STOP = 0.07; // s the night freezes on a bump, so the hit lands

export class NightScene extends Phaser.Scene {
  night!: Night;
  speaker!: Toggle; // read by tests
  shaker!: Toggle; // read by tests
  pauser!: Toggle; // read by tests
  juice!: Juice; // read by tests
  owned!: Owned; // read by tests
  private staggered = false; // this dizzy spell's first hit has landed
  private tension!: Tension;
  controls!: Controls; // read by tests
  forest!: Forest; // read by tests
  figure!: Figure; // read by tests
  troupe!: Troupe; // read by tests
  crowd!: Crowd; // read by tests
  treats!: Treats; // read by tests
  hud!: Hud; // read by tests
  chain!: Chain; // read by tests
  private smiles!: Smiles;
  shine!: Shine; // read by tests
  private gleam!: Gleam;
  sky!: Sky; // read by tests
  private hut!: Hut;
  boss!: Boss; // read by tests
  private dozing = false;
  private cheering = false; // the night is won and the win screen is on its way
  private lag = 0;
  private eye!: Eye;
  private frozen = 0; // s of hit-stop left
  private freed?: (typeof ELVES)[number]; // the elf this night's win freed, once it is saved
  played!: number; // which night this is, 0 for night 1, read by tests
  private fresh!: boolean; // never won before: a win counts in the nights won and frees an elf
  private tonight = 0; // the crumbs this night kept, once they are saved: the hut counts them up
  private frost!: number; // this night's number if played on Frost, as the map's snowflake says, else -1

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
    const { crumbs, perks, won, frost: frosty, hung, wear, cosy } = kept();
    this.played = played ?? first(won);
    this.frost = frosty & (1 << this.played) ? this.played : -1;
    this.fresh = (won & (1 << this.played)) === 0; // a won night replays for crumbs only
    this.freed = undefined;
    this.night = night(Math.floor(Math.random() * 2 ** 32), this.ring(), perks, freed(won), this.played); // a restarted night starts fresh
    mode(this.night, this.frost >= 0, cosy);
    this.night.treasure.sought = !(hung & (1 << this.played));
    const w = this.night.wichtel;
    this.lag = this.frozen = 0;
    this.dozing = this.cheering = false;
    this.forest = new Forest(this, w.x, w.y, this.night.place.ground);
    this.hut = new Hut(this, won === 0);
    this.figure = new Figure(this, wear);
    this.juice = new Juice(this);
    this.troupe = new Troupe(this, this.figure, this.juice, this.night.company.count);
    this.smiles = new Smiles(this, this.juice);
    this.crowd = new Crowd(this, this.juice, this.smiles);
    this.treats = new Treats(this, this.juice);
    this.shine = new Shine(this);
    this.gleam = new Gleam(this);
    this.sky = new Sky(this, this.juice);
    this.boss = new Boss(this);
    this.hud = new Hud(this, this.night.mugs);
    this.chain = new Chain(this, this.juice);
    this.speaker = new Toggle(this, SPEAKER);
    this.shaker = new Toggle(this, SHAKER, 1);
    this.pauser = new Toggle(this, PAUSER, 2);
    this.tension = new Tension();
    this.night.chimney.first = won + crumbs === 0 && !Object.values(perks).some(Boolean);
    this.controls = new Controls(this, this.night.chimney.first);
    this.eye = new Eye(this.cameras.main, w.x, w.y);
    this.owned = new Owned(this, perks, this.night.pull, bought);
  }

  update(_: number, real: number) {
    const { night: n } = this;
    const delta = this.smiles.slow(n, real);
    const { time } = this.smiles;
    const w = n.wichtel;
    this.advance(delta);
    const t = this.lag / STEP;
    const x = Phaser.Math.Linear(w.prevX, w.x, t);
    const y = Phaser.Math.Linear(w.prevY, w.y, t);
    // The camera is moved here, not by startFollow, so the snow, trees and Wichtel all draw at this
    // frame's scroll, and it aims at the feet, not the bobbing sprite.
    const cam = this.cameras.main;
    if (!this.dozing) this.eye.follow(n, x, y, delta); // asleep, he stays where the sleepy scene draws him
    this.juice.step(delta / 1000);
    cam.setScroll(Math.round(this.eye.x) + this.juice.shakeX, Math.round(this.eye.y) + this.juice.shakeY);
    this.forest.follow(cam, x, y, n);
    if (!this.dozing)
      this.figure.draw(n, Math.round(x), Math.round(y), this.controls.move.lengthSq() > 0, delta);
    this.troupe.draw(n, t, Math.round(x), Math.round(y));
    this.crowd.draw(n, x, time / 1000, cam.scrollY);
    this.boss.draw(n, time / 1000, cam.scrollY);
    this.treats.draw(n, Math.round(x), Math.round(y), cam, time / 1000);
    this.shine.draw(n, x, y, time / 1000, cam.scrollY);
    this.gleam.draw(n, x, y, time / 1000, cam.scrollY);
    this.hut.draw(n, Math.round(x), Math.round(y), cam, time / 1000);
    this.owned.draw(Math.round(x), Math.round(y));
    this.speaker.draw();
    this.shaker.draw();
    this.pauser.draw();
    this.sky.draw(n, cam, time / 1000);
    this.juice.draw(cam, time / 1000);
    this.tension.step(n, delta / 1000);
    music(mood(n), this.tension.notch, this.tension.relieved, this.played);
    this.hud.draw(n, delta / 1000);
    this.chain.draw(n, x, y - AIM_Y, delta / 1000);
    this.smiles.draw();
    if (!this.dozing && !this.cheering) this.end(x, y);
    if (n.finds.prizes.length > 0) this.over("sack");
    else if (n.offer.length > 0) this.over("cards");
  }

  /** Steps the night through this frame's time, and plays and shows what the steps changed. */
  private advance(delta: number) {
    const { night: n } = this;
    const { cocoa, wichtel: w } = n;
    const { delivered, carrying, x: hutX, y: hutY } = n.chimney;
    const { thrown } = n.cookies;
    const stance = n.general.state;
    const grump = n.horde.grump[n.general.slot];
    this.run(delta);
    this.stagger(grump);
    if (n.cookies.thrown > thrown) play("throw");
    if (n.cocoa < cocoa) this.bumped();
    perked(n, cocoa, this.hud, this.juice, this.figure);
    if (n.general.state !== stance) this.frozen += warn(n, stance === "asleep", this.juice);
    if (n.chimney.x !== hutX) play("lit", 0, n.chimney.goalX - w.x); // a frame can deliver and light the next, so `lit` may not change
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

  /** A taken card lands on him in a burst and the joy bar flashes, an evolution's bigger and with a shake; a mug of cocoa shows at once. */
  joy(icon: string, evolved: boolean) {
    this.figure.take(icon);
    this.hud.flash();
    this.hud.show(this.night.cocoa);
    this.juice.burst(this.wichtel.x, this.wichtel.y - AIM_Y, evolved ? 90 : 30);
    if (evolved) this.juice.shake(0.3, 5);
  }

  /** Runs the fixed steps this frame's time owes, none during hit-stop. */
  private run(delta: number) {
    const { night: n, controls } = this;
    if (!controls.read()) return; // a new player's night waits for his first step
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
    const crumbs = haul(n.crumbs + (n.won ? n.dropped.lying : 0), this.frost >= 0); // those still flying to him count too
    const saved = keep(crumbs, n.won ? this.played : -1, n.won ? this.frost : -1);
    this.tonight = saved ? crumbs : 0;
    if (n.won && this.fresh && saved) this.freed = ELVES.find(({ place }) => place === n.place.ground); // a first win frees the elf held there, if one is
    if (n.asleep) this.doze(x, y);
    if (n.won) this.cheer();
  }

  /** The last bump lays him in the snow; the sleepy screen follows once its shake has played. */
  private doze(x: number, y: number) {
    this.dozing = true;
    play("sleep");
    this.figure.hide(); // the sleepy scene draws him asleep, above its dim
    const lies = [x - Math.round(this.eye.x), y - Math.round(this.eye.y)] as const; // once the shake ends
    this.scene.launch("sleepy", sleeper(this.night, lies, this.tonight)); // it runs from now, so the Zzz keeps floating once the night pauses
    this.time.delayedCall(DOZE, () => this.scene.pause());
  }

  /** The General smiles: a moment to see it, then the win screen over the paused night. */
  private cheer() {
    this.cheering = true;
    record(this.played, this.night.clock);
    play("win");
    this.figure.squash(0.75, 1.3);
    this.time.delayedCall(finale(this, this.night, this.juice, this.freed?.sprite), () => {
      if (this.fresh && this.played === PLACES.length - 1) return this.scene.start("ending"); // the first win of the last night: Santa is free
      this.scene.launch("won", {
        freed: this.freed?.name,
        boss: this.night.general.called,
        tonight: this.tonight,
        free: freed(kept().won),
      });
      this.scene.pause();
    });
  }

  /** A full joy bar's cards, or a sack's prizes, show over the night, which waits. */
  private over(scene: "cards" | "sack") {
    if (scene === "cards") this.hud.joy(1, 1);
    play("levelUp");
    this.scene.launch(scene);
    this.scene.pause();
  }

  private bumped() {
    play("bump");
    const charged = byBoss(this.night);
    this.juice.shake(charged ? 0.35 : 0.2, charged ? 9 : 6);
    this.frozen = HIT_STOP;
    this.figure.squash(1.35, 0.7); // squashed by the shove
  }
}
