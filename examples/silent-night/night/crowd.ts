import Phaser from "phaser";
import {
  CAROLER,
  CHARGER,
  GENERAL,
  GOLDEN,
  ICER,
  JUMPER,
  MAX,
  NUTCRACKER,
  SHOOTER,
  SNOWBALLER,
  STOP,
  type Horde,
} from "./horde";
import { AIM, CROUCH } from "./acts";
import { Stunts, lift } from "./stunts";
import type { Juice } from "./juice";
import type { Smiles } from "./smiles";
import type { General } from "./general";
import type { Night } from "./night";
import { LOOKS, STEPS } from "./humbugs";
import { Flights } from "./flights";
import { Quirks } from "./quirks";

const WADDLE = 0.2; // s per waddle frame
const BAR_Y = 15; // px above the feet the grump bar floats, just over the head
const TALL = 8; // px higher over a golden grump
const BARS = Array.from({ length: 8 }, (_, fill) => `bar-${fill}`); // texture keys by eighths filled, made once
const looks = (key: string) => [`${key}-0`, `${key}-1`, `${key}-0-calm`, `${key}-1-calm`]; // two grumpy frames, then two calm
const SOLDIERS = ["nut", "nut-side", "guard", "guard-side"];
const NUTS = SOLDIERS.map(looks);
const WINDS = SOLDIERS.map((key) => [...looks(`wind-${key}`), `wind-${key}-turn-0`, `wind-${key}-turn-1`]); // and the key turning
const ROYALS = ["royal", "royal-side"].map((key) => [
  ...looks(`wind-${key}`),
  `wind-${key}-turn-0`,
  `wind-${key}-turn-1`,
]); // the castle's Guards, always wind-up ones
const ICE = Array.from({ length: STEPS }, (_, step) => looks(`ice-humbug-${step}`));
const TURN = 0.12; // s per quarter turn of a standing wind-up soldier's key
const GUARD = 27; // grump points from which a nutcracker is of the black guard: minute three on
const STEP = 9; // grump points per step of a Humbug's toughness: a minute or two each
const HUMBUGS = Array.from({ length: LOOKS }, (_, look) =>
  Array.from({ length: STEPS }, (_, step) => looks(`humbug-${look}-${step}`)),
);
const GOLD = looks("golden");
const CAROLERS = Array.from({ length: STEPS }, (_, step) => looks(`caroler-${step}`));
const warned = (name: string) =>
  Array.from({ length: STEPS }, (_, step) => [
    ...looks(`${name}-${step}`),
    `${name}-${step}-2`,
    `${name}-${step}-3`,
  ]); // and its warning, and the jumper's leap
const OWN: Record<number, string[][]> = {
  [SNOWBALLER]: warned("thrower"),
  [JUMPER]: warned("jumper"),
  [CHARGER]: warned("charger"),
  [SHOOTER]: warned("shooter"),
  [ICER]: warned("icer"),
};
const MARCHING = ["grumpy", "blink", "chomp"].map((face) => [0, 1, 2].map((legs) => `${face}-${legs}`));
const LEGS = [1, 0, 2, 0]; // his march: left boot up, down, right up, down
const KEY = [0, 1]; // a turning key's bow: flat, then edge-on
const MOODS = [0, 0, 0, 0, 1, 0, 0, 2, 0, 2, 0, 0, 0, 0, 1, 2]; // the face he makes every quarter second: grumpy, a blink, a snap of the jaw
// A boss's frames, after its art's key prefix (`general.art`): each night's boss bakes all of them.
const WARNING = ["warn-0", "warn-1", "warn-2", "warn-3"]; // he telegraphs
const LEANING = ["lean-0", "lean-1"];
const REELING = ["dizzy-0", "dizzy-1"];
const WAVES = ["calm-0", "calm-0", "calm-1", "calm-2", "calm-1", "calm-2"];
const KEYS = new Map<string, Map<string, string>>(); // `${art}-${frame}`, made once per art, so drawing allocates no string
const SING_Y = 22; // px above a singer's feet its note floats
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
  private readonly flights: Flights; // what the snowball grumps, and a boss, lob

  constructor(scene: Phaser.Scene, juice: Juice, smiles: Smiles) {
    this.juice = juice;
    this.smiles = smiles;
    this.flights = new Flights(scene);
    this.stunts = new Stunts(scene);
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
  }

  // shortcut: Humbugs draw at the last step's position, not interpolated; fine at 60 Hz, add prev arrays if they judder at 120 Hz.
  draw(n: Night, wx: number, time: number, top: number) {
    const { horde, general } = n;
    this.smiles.begin(n);
    this.flights.draw(n, top);
    this.stunts.draw(n, top);
    for (let i = 0; i < MAX; i++) {
      const image = this.images[i];
      const bar = this.bars[i];
      const boss = horde.kind[i] === GENERAL;
      const hurt = !boss && horde.grumpy(i) && horde.grump[i] < horde.full[i]; // the General's bar is the HUD's
      image.setVisible(horde.alive[i] === 1);
      this.shadows[i].setVisible(horde.alive[i] === 1);
      bar.setVisible(hurt);
      this.sing(n, i, time, top);
      if (!horde.alive[i]) continue;
      const x = Math.round(horde.x[i]);
      const y = Math.round(horde.y[i]);
      const frame = waddle(horde, i, time);
      const calm = this.smiles.smiling(horde, i);
      const up = horde.kind[i] === JUMPER && !calm ? Math.round(lift(horde.act[i])) : this.smiles.hop(i);
      image
        .setPosition(x, y - up)
        .setTexture(texture(n, i, frame, calm, time))
        .setFlipX(flipped(n, i, calm ? x < wx : x > wx)) // a calm one faces the way it waddles, away from him
        .setDepth(y - top);
      tint(image, !calm && (boss ? warning(general, time) : aiming(horde, i, time)), horde.flash[i] > 0);
      this.smile(i, calm, boss);
      if (hurt)
        bar
          .setPosition(x, y - up - head(horde, i))
          .setTexture(BARS[Math.min(7, Math.max(1, Math.round((8 * horde.grump[i]) / horde.full[i])))])
          .setDepth(y - top + 0.5);
      this.shadows[i].setPosition(x, y).setTexture(boss ? "shadow-big" : "shadow");
    }
    this.quirks.draw(n, time);
  }

  /** A singing caroler's song ring round its feet, and a note bobbing over its head and over a grump Eetu's bells hold. */
  private sing(n: Night, i: number, time: number, top: number) {
    const sings = singing(n, i);
    const on = sings || (n.horde.held[i] > 0 && n.horde.grumpy(i));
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

  /** Glitter from slot i's middle, once as it calms. */
  private smile(i: number, calm: boolean, boss: boolean) {
    const image = this.images[i];
    if (calm && !this.smiled[i])
      this.juice.burst(image.x, image.y - image.height / 2, boss ? BOSS_GLITTER : GLITTER);
    this.smiled[i] = calm ? 1 : 0;
  }
}

/** px above slot i's feet its grump bar floats. */
function head({ kind }: Horde, i: number) {
  return kind[i] === GOLDEN ? BAR_Y + TALL : BAR_Y;
}

/** Slot i's waddle frame: neighbours out of step, so a crowd shuffles; one Eetu's bells hold stands. */
function waddle({ held }: Horde, i: number, time: number) {
  return held[i] > 0 ? 0 : (Math.floor(time / WADDLE) + i) % 2;
}

/** Slot i's look this frame: its own waddle by how tough it is, a nutcracker's march, or the General's stance. */
function texture(n: Night, i: number, frame: number, calm: boolean, time: number) {
  const { horde, general } = n;
  if (horde.kind[i] === GENERAL) return key(general.art, look(general, time, calm));
  if (horde.kind[i] === CAROLER)
    return CAROLERS[Math.min(STEPS - 1, Math.floor(horde.full[i] / STEP))][frame + (calm ? 2 : 0)];
  if (horde.kind[i] === GOLDEN) return GOLD[frame + (calm ? 2 : 0)];
  if (horde.kind[i] in OWN) return own(n, i, frame, calm);
  if (horde.kind[i] === NUTCRACKER && !calm && horde.turning(i))
    return soldier(horde, i)[4 + cycle(KEY, time, TURN)];
  return (horde.kind[i] === NUTCRACKER ? soldier(horde, i) : humbug(horde, i))[frame + (calm ? 2 : 0)];
}

/** A night's own grump's look: its waddle, its warning before it attacks, a jumper's leap, or calm. */
function own(n: Night, i: number, frame: number, calm: boolean) {
  const { horde } = n;
  const look = OWN[horde.kind[i]][Math.min(STEPS - 1, Math.floor(horde.full[i] / STEP))];
  if (calm) return look[frame + 2];
  if (horde.aloft(i)) return look[5];
  return warns(n, i) ? look[4] : look[frame];
}

/** Whether slot i is about to hop, dash, throw or fire. */
function warns({ horde, wichtel, senders }: Night, i: number) {
  if (horde.kind[i] === JUMPER) return horde.act[i] < CROUCH;
  for (const s of senders) if (s.winding(wichtel, horde, i)) return true;
  return false;
}

/** A charger's red blink as it aims. */
function aiming({ kind, act }: Horde, i: number, time: number) {
  return kind[i] === CHARGER && act[i] > 0 && act[i] < AIM && Math.floor(time / BLINK) % 2 === 0;
}

/** Whether slot i is a grumpy caroler standing to sing, its song ring slowing the Wichtel inside it. */
function singing({ horde, wichtel: w }: Night, i: number) {
  return (
    horde.kind[i] === CAROLER && horde.grumpy(i) && Math.hypot(horde.x[i] - w.x, horde.y[i] - w.y) <= STOP + 1
  );
}

/** The texture key of a boss's frame. */
function key(art: string, frame: string) {
  let frames = KEYS.get(art);
  if (!frames) KEYS.set(art, (frames = new Map<string, string>()));
  let k = frames.get(frame);
  if (!k) frames.set(frame, (k = `${art}-${frame}`));
  return k;
}

function soldier(horde: Horde, i: number) {
  if (horde.royal[i]) return ROYALS[sideways(horde, i) ? 1 : 0];
  return (horde.wind[i] >= 0 ? WINDS : NUTS)[(sideways(horde, i) ? 1 : 0) + (horde.full[i] >= GUARD ? 2 : 0)];
}

function humbug({ full, royal }: Horde, i: number) {
  if (royal[i]) return ICE[Math.min(STEPS - 1, Math.floor(full[i] / STEP))];
  const look = HUMBUGS[(i * 7) % LOOKS]; // a stride coprime to LOOKS, so neighbouring slots look different
  return look[Math.min(STEPS - 1, Math.floor(full[i] / STEP))];
}

function sideways({ vx, vy }: Horde, i: number) {
  return Math.abs(vx[i]) > Math.abs(vy[i]);
}

/** Whether slot i faces left: a grumpy soldier the way it marches, everyone else as `left` says. */
function flipped({ horde, general }: Night, i: number, left: boolean) {
  if (i === general.slot && general.state === "charge") return general.aimX < 0; // he leans along his line, also past the Wichtel
  return horde.kind[i] === NUTCRACKER && horde.calm[i] === 0 ? horde.vx[i] < 0 : left;
}

/** The General's texture: each stance moves its own way, and he never stands still. */
function look(general: General, time: number, calm: boolean) {
  if (calm) return cycle(WAVES, time, 0.25);
  if (general.state === "open") return cycle(REELING, time, 0.3);
  if (general.state === "charge") return cycle(LEANING, time, 0.08);
  if (general.state === "telegraph") return cycle(WARNING, time, 0.1);
  if (general.state === "shout") return cycle(WARNING, time, 0.15); // he stomps and roars, unblinking: no attack comes
  return MARCHING[cycle(MOODS, time, 0.25)][cycle(LEGS, time, 0.18)];
}

/** The frame at `time`, each shown `s` seconds. */
function cycle<T>(frames: readonly T[], time: number, s: number) {
  return frames[Math.floor(time / s) % frames.length];
}

/** The General's red blink before a charge. */
function warning(general: General, time: number) {
  return general.state === "telegraph" && Math.floor(time / BLINK) % 2 === 0;
}

/** Red while the General telegraphs, white after a hit, else its own colours. */
function tint(image: Phaser.GameObjects.Image, warn: boolean, hit: boolean) {
  if (warn) image.setTint(0xc8423b).setTintMode(Phaser.TintModes.FILL);
  else if (hit) image.setTint(0xffffff).setTintMode(Phaser.TintModes.FILL);
  else image.clearTint();
}
