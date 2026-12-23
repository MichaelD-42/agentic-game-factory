import Phaser from "phaser";
import {
  APPLE,
  CAROLER,
  CHARGER,
  GENERAL,
  GOOSE,
  GOSLING,
  JUMPER,
  MAX,
  NUTCRACKER,
  STOP,
  type Horde,
} from "./horde";
import { AIM } from "./acts";
import { WOBBLE } from "./apples";
import { trains } from "./visitors";
import { Stunts, lift } from "./stunts";
import type { Juice } from "./juice";
import type { Smiles } from "./smiles";
import type { General } from "./general";
import type { Night } from "./night";
import { Callers } from "./callers";
import { Drums } from "./drums";
import { Flights } from "./flights";
import { Frolic } from "./frolic";
import { Garland } from "./garland";
import { texture } from "./looks";
import { Merry } from "./merry";
import { Slopes } from "./slopes";
import { Hugs } from "./hugs";
import { Quirks } from "./quirks";
import { TUMBLE } from "./sled";
import { Murmur } from "./murmur";
import { Plunge } from "./plunge";
import { Punch } from "./punch";
import { Rolls } from "./rolls";
import { play } from "./sound";

const WADDLE = 0.2; // s per waddle frame
const OVER = 3; // px over its head a grump's bar floats
const BARS = Array.from({ length: 8 }, (_, fill) => `bar-${fill}`); // texture keys by eighths filled, made once
const SING_Y = 32; // px above a singer's feet its note floats
const BOB = 3; // px the note bobs
const BLINK = 0.1; // s per red blink while the General telegraphs
const GLITTER = 10; // sparks a calmed grump bursts into
const BOSS_GLITTER = 60;

/** Draws the horde: one image per pool slot, made once, shown while its Humbug is alive. */
export class Crowd {
  private readonly images: Phaser.GameObjects.Image[] = [];
  private readonly shadows: Phaser.GameObjects.Image[] = [];
  private readonly bars: Phaser.GameObjects.Image[] = [];
  private readonly songs: Phaser.GameObjects.Image[] = []; // a singing caroler's song ring on the snow
  private readonly notes: Phaser.GameObjects.Image[] = []; // and the note over its head
  private readonly smiled = new Uint8Array(MAX); // slots whose calming has burst
  private readonly juice: Juice;
  private readonly smiles: Smiles;
  private readonly stunts: Stunts;
  readonly quirks: Quirks; // read by tests
  readonly hugs: Hugs; // read by tests
  private readonly tossed = new Uint8Array(MAX); // still turned by the sled
  readonly punch: Punch; // read by tests
  readonly rolls: Rolls; // read by tests
  readonly drums: Drums; // read by tests
  readonly callers: Callers; // read by tests
  readonly garland: Garland; // read by tests
  readonly merry: Merry; // read by tests
  readonly slopes: Slopes; // read by tests
  readonly frolic: Frolic; // read by tests
  private readonly plunge: Plunge;
  private readonly murmur = new Murmur();
  private readonly flights: Flights; // what the snowball grumps, and a boss, lob

  constructor(scene: Phaser.Scene, juice: Juice, smiles: Smiles) {
    this.juice = juice;
    this.smiles = smiles;
    this.punch = new Punch(scene);
    this.flights = new Flights(scene);
    this.stunts = new Stunts(scene);
    this.plunge = new Plunge(scene);
    this.garland = new Garland(scene);
    this.merry = new Merry(scene);
    this.slopes = new Slopes(scene);
    this.frolic = new Frolic(scene, juice);
    this.rolls = new Rolls(scene, juice);
    this.drums = new Drums(scene);
    this.callers = new Callers(scene);
    for (let i = 0; i < MAX; i++) {
      this.shadows.push(
        scene.add
          .image(0, 0, "shadow")
          .setAlpha(0.6)
          .setDepth(-1e5 + 1),
      );
      this.images.push(scene.add.image(0, 0, "humbug-0-0-0").setOrigin(0.5, 1));
      this.bars.push(scene.add.image(0, 0, "bar-1").setVisible(false));
      this.songs.push(
        scene.add
          .image(0, 0, "song")
          .setAlpha(0.5)
          .setDepth(-1e5 + 2)
          .setVisible(false),
      );
      this.notes.push(scene.add.image(0, 0, "note").setVisible(false));
    }
    this.quirks = new Quirks(scene, this.images);
    this.hugs = new Hugs(scene, this.images, this.shadows);
  }

  // shortcut: Humbugs draw at the last step's position, not interpolated; fine at 60 Hz, add prev arrays if they judder at 120 Hz.
  draw(n: Night, wx: number, time: number, top: number) {
    const { horde, general } = n;
    this.smiles.begin(n);
    this.punch.step(time, top);
    this.flights.draw(n, time, top);
    this.stunts.draw(n, top);
    this.drums.draw(n, time);
    this.callers.draw(n, time, top);
    for (let i = 0; i < MAX; i++) {
      const image = this.images[i];
      const bar = this.bars[i];
      const boss = horde.kind[i] === GENERAL;
      const hurt = !boss && horde.grumpy(i) && horde.grump[i] < horde.full[i]; // the General's bar is the HUD's
      image.setVisible(horde.alive[i] === 1);
      this.shadows[i].setVisible(horde.alive[i] === 1);
      bar.setVisible(hurt);
      this.sing(n, i, time, top);
      if (!horde.alive[i]) {
        this.punch.clear(i, image);
        continue;
      }
      this.punch.at(horde, i, image, wx);
      const x = Math.round(horde.x[i]);
      const y = Math.round(horde.y[i]);
      const frame = waddle(horde, i, time);
      const calm = this.smiles.smiling(horde, i);
      const up = horde.kind[i] === JUMPER && !calm ? Math.round(lift(horde.act[i])) : this.smiles.hop(i);
      image
        .setPosition(x + this.punch.dx, y - up)
        .setTexture(texture(n, i, frame, calm, time))
        .setFlipX(flipped(n, i, calm ? x < wx : x > wx)) // a calm one faces the way it waddles, away from him
        .setDepth(y - top);
      tint(
        image,
        !calm && (boss ? warning(general, time) : aiming(horde, i, time)),
        this.punch.white,
        this.punch.pink,
      );
      this.smile(n, i, calm, boss);
      if (hurt)
        bar
          .setPosition(x, y - up - image.height - OVER)
          .setTexture(BARS[Math.min(7, Math.max(1, Math.round((8 * horde.grump[i]) / horde.full[i])))])
          .setDepth(y - top + 0.5);
      this.shadows[i].setPosition(x, y).setTexture(boss ? "shadow-big" : "shadow");
    }
    this.quirks.draw(n, time);
    this.hugs.draw(n, time);
    this.tumble(n);
    this.frolic.draw(n, this.images, time, top);
    this.plunge.draw(n, this.images, time, top);
    this.rolls.draw(n, this.images, time, top);
    this.garland.draw(n, this.images, time, top);
    this.merry.draw(n);
    this.slopes.draw(n, time, top);
    this.murmur.step(n, time);
  }

  /** Whom the sled bowled over somersaults through the air. */
  private tumble({ sled: { tumbles } }: Night) {
    for (let i = 0; i < MAX; i++) {
      if (tumbles[i] === 0 && !this.tossed[i]) continue;
      const t = 1 - tumbles[i] / TUMBLE;
      this.tossed[i] = Number(t < 1);
      const image = this.images[i];
      image
        .setAngle(t < 1 ? 720 * t * (image.flipX ? -1 : 1) : 0)
        .setY(image.y - Math.round(Math.sin(t * Math.PI) * 22));
    }
  }

  /** A singing caroler's song ring round its feet, and a note bobbing over its head and over a grump Eetu's bells hold. */
  private sing(n: Night, i: number, time: number, top: number) {
    const sings = singing(n, i);
    const on = sings || (n.horde.held[i] > 0 && n.pin.flat[i] === 0 && n.horde.grumpy(i));
    this.songs[i].setVisible(sings);
    this.notes[i].setVisible(on);
    if (!on) return;
    const x = Math.round(n.horde.x[i]);
    const y = Math.round(n.horde.y[i]);
    this.songs[i].setPosition(x, y);
    this.notes[i]
      .setPosition(x + 4, y - SING_Y - Math.round(Math.abs(Math.sin(time * 4 + i)) * BOB))
      .setDepth(y - top + 0.5);
  }

  /** Glitter from slot i's middle and a giggle from its side, once as it calms; the win's jingle plays alone. */
  private smile(n: Night, i: number, calm: boolean, boss: boolean) {
    const image = this.images[i];
    if (calm && !this.smiled[i]) {
      this.juice.burst(image.x, image.y - image.height / 2, boss ? BOSS_GLITTER : GLITTER);
      this.punch.smile(i, image.x, image.y);
      if (!n.won) play("pacify", 0, image.x - n.wichtel.x);
    }
    this.smiled[i] = calm ? 1 : 0;
  }
}

/** Slot i's waddle frame: neighbours out of step, so a crowd shuffles; one Eetu's bells hold stands. */
function waddle({ held }: Horde, i: number, time: number) {
  return held[i] > 0 ? 0 : (Math.floor(time / WADDLE) + i) % 2;
}

/** A charger's red blink as it aims, and a toffee apple's as it wobbles. */
function aiming({ kind, act }: Horde, i: number, time: number) {
  const until = kind[i] === CHARGER ? AIM : kind[i] === APPLE ? WOBBLE : 0;
  return act[i] > 0 && act[i] < until && Math.floor(time / BLINK) % 2 === 0;
}

/** Whether slot i is a grumpy caroler standing to sing, its song ring slowing the Wichtel inside it. */
function singing({ horde, wichtel: w }: Night, i: number) {
  return (
    horde.kind[i] === CAROLER && horde.grumpy(i) && Math.hypot(horde.x[i] - w.x, horde.y[i] - w.y) <= STOP + 1
  );
}

/** Whether slot i faces left: a train, a goose and a grumpy soldier the way they go, everyone else as `left` says. */
function flipped({ horde, general }: Night, i: number, left: boolean) {
  if (i === general.slot && general.state === "charge") return general.aimX < 0; // he leans along his line, also past the Wichtel
  if (trains(horde.kind[i])) return horde.vx[i] < 0;
  const ownWay = horde.kind[i] === NUTCRACKER || horde.kind[i] === GOOSE || horde.kind[i] === GOSLING;
  return ownWay && horde.calm[i] === 0 ? horde.vx[i] < 0 : left;
}

/** The General's red blink before a charge. */
function warning(general: General, time: number) {
  return general.state === "telegraph" && Math.floor(time / BLINK) % 2 === 0;
}

/** Red while the General telegraphs, pink as it smiles, white after a hit, else its own colours. */
function tint(image: Phaser.GameObjects.Image, warn: boolean, white: number, pink: boolean) {
  if (warn) image.setTint(0xa81810).setTintMode(Phaser.TintModes.ADD);
  else if (pink) image.setTint(0x903060).setTintMode(Phaser.TintModes.ADD);
  else if (white > 0) image.setTint(white).setTintMode(Phaser.TintModes.ADD);
  else image.clearTint();
}
