import { t } from "../lang";
import Phaser from "phaser";
import { ENTRANCE, enter } from "./entrance";
import { plateBottom } from "./hud";
import { Poofs } from "./poofs";
import type { Night } from "./night";
import { NOTES } from "./choirmaster";
import { STYLE } from "./sleepy";
import type { Juice } from "./juice";
import { PLACES } from "./places";
import { play } from "./sound";
import { painted } from "./looks";
import { eighth } from "./rolls";

const BAR = 80; // px: the General's grump bar at full, bottom centre
const PLATE = 120; // px wide at least: the Colonel's name is longer
const UP = 19; // px from the bottom of the screen to his bar: at the top it hid him as he telegraphed from above (roast, 2026-12-04)
export const PLATE_TOP = UP + 4; // px from the bottom of the screen to its plate's top edge
const STARS_Y = 6; // px over his head his dizzy stars circle, over his hat
const PUFFS = 40; // flakes a second his charge kicks up
const CLOUD = 5; // of them to a cloud of snow
const HAT = 14;
const STARS = 2; // glints circling his hat while he stands dizzy
const ORBIT = 20; // px out from the middle of his hat they circle
const SPIN = 4; // radians a second they circle

const RAGE = "Grr... still grumpy!"; // the King's shout between two phases
const OVER = 90; // a booth before a horse never hides it
const PIN_Y = 6; // and the Baker's rolling pin
const NOTE_Y = 14; // px above the snow his notes fly, at his chest

/** What only the night's boss has: his named grump bar in the HUD, a "!" before every attack, stars while he stands open,
 * snow kicked up as he charges, and the Choirmaster's notes, the Baker's rolling pin or the Colonel's corks. */
export class Boss {
  private readonly bar: Phaser.GameObjects.Container;
  private readonly fill: Phaser.GameObjects.Rectangle;
  private readonly plate: Phaser.GameObjects.Rectangle;
  private readonly name: Phaser.GameObjects.Text;
  readonly mark: Phaser.GameObjects.Text;
  private readonly stars: Phaser.GameObjects.Image[] = [];
  private readonly notes: Phaser.GameObjects.Image[] = [];
  private lastX = 0; // where he stood last frame: snow kicks up only while he moves
  private lastY = 0;
  private readonly shout: Phaser.GameObjects.Text;
  private readonly dust: Poofs;
  private readonly snow: Phaser.GameObjects.Particles.ParticleEmitter; // from under his charging boots
  private puff = 0; // the last puff, counted from the scene's start
  private readonly scene: Phaser.Scene;
  private filled = -1; // px of the fill last drawn: a Rectangle resize allocates
  private was: Night["general"]["state"] = "asleep"; // his stance last frame: a new shout shows once

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
    this.plate = scene.add
      .rectangle(0, -4, PLATE, 19, 0x0b1118)
      .setOrigin(0.5, 0)
      .setStrokeStyle(1, 0x6d84a8); // or his name and bar fuse with snowy firs
    const track = scene.add.rectangle(0, 0, BAR, 3, 0x5a3a46); // the grumps he has lost, dull red
    this.fill = scene.add.rectangle(-BAR / 2, 0, BAR, 3, 0xc8423b).setOrigin(0, 0.5);
    this.name = scene.add.text(0, 4, "", { ...STYLE, color: "#eef4f8" }).setOrigin(0.5, 0);
    this.bar = scene.add
      .container(0, 0, [this.plate, track, this.fill, this.name])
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
      .text(0, 0, "", {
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
    this.dust = new Poofs(scene, 4);
    for (let i = 0; i < STARS; i++) this.stars.push(scene.add.image(0, 0, "star"));
    for (let i = 0; i < NOTES; i++) this.notes.push(scene.add.image(0, 0, "note").setVisible(false));
    this.hide();
  }

  draw(n: Night, time: number, top: number) {
    const { general: g, horde } = n;
    this.dust.draw(time);
    this.shout.setVisible(
      (g.state === "march" || g.state === "shout") && !n.asleep && !n.won && n.offer.length === 0,
    ); // never over his "!", the cards or the sleepy screen
    if (g.state === "shout" && g.state !== this.was) this.call(t(RAGE));
    this.was = g.state;
    this.sing(n, top);
    if (g.slot < 0 || !horde.grumpy(g.slot)) return this.hide();
    if (!this.bar.visible) this.wake(g.name);
    const x = Math.round(horde.x[g.slot]);
    const y = Math.round(horde.y[g.slot]);
    const { width: across, height } = this.scene.scale;
    this.bar.setVisible(true).setPosition(Math.round(across / 2), height - UP);
    const { wide, tall } = painted(g.art);
    const width = Math.max(1, Math.round((BAR * horde.grump[g.slot]) / horde.full[g.slot]));
    if (width !== this.filled) this.fill.setSize((this.filled = width), 3);
    const clear = top + plateBottom(across) + this.mark.height + 2; // never behind the HUD's strip
    this.mark.setVisible(g.state === "telegraph").setPosition(x + wide / 2, Math.max(y - tall + HAT, clear));
    this.kick(n, x, y, time, top);
    for (let i = 0; i < STARS; i++) {
      const a = time * SPIN + (i * Math.PI * 2) / STARS;
      this.stars[i]
        .setVisible(g.state === "open")
        .setPosition(
          Math.round(x + Math.cos(a) * ORBIT),
          Math.round(y - tall - STARS_Y + 2 + Math.sin(a) * 2),
        )
        .setDepth(y - top + 0.5);
    }
  }

  /** Snow kicks up under his boots while he charges, if his charge moves him. */
  private kick(n: Night, x: number, y: number, time: number, top: number) {
    if (x === this.lastX && y === this.lastY) return; // a frame between two steps keeps its puff for the next step's frame
    const puff = Math.floor(time * PUFFS); // by time, so a fast display kicks up no more
    if (n.general.state === "charge" && !n.asleep && puff !== this.puff) {
      this.snow.emitParticleAt(x, y);
      if (puff % CLOUD === 0) this.dust.rise(x, y + 2, time, top);
    }
    this.puff = puff;
    this.lastX = x;
    this.lastY = y;
  }

  /** The Choirmaster's notes or the Colonel's corks in flight; none for the General, and none once the night stopped. */
  private sing(n: Night, top: number) {
    const { notes } = n.general;
    for (let k = 0; k < NOTES; k++) {
      const on = k < notes.life.length && notes.life[k] > 0 && !n.asleep && !n.won;
      this.notes[k].setVisible(on);
      if (!on) continue;
      const y = Math.round(notes.y[k]);
      const pin = n.general.sent === "pin-boss"; // it rolls on the floor, across its way
      const rides = n.general.sent === "woodhorse"; // it gallops the way it looks
      this.notes[k]
        .setFlipX(rides && notes.vx[k] < 0)
        .setTexture(n.general.sent)
        .setPosition(Math.round(notes.x[k]), y - (pin ? PIN_Y : NOTE_Y))
        .setRotation(pin ? eighth(notes.vx[k], notes.vy[k]) : 0)
        .setDepth(y - top + (rides ? OVER : 1));
    }
  }

  /** His name pops into the HUD and he comes in across the screen. */
  private wake(name: string) {
    this.name.setText(t(name).toUpperCase());
    const wide = Math.max(PLATE, this.name.width + 8);
    this.plate.setSize(wide, 19).setOrigin(0.5, 0);
    this.scene.tweens.add({
      targets: this.name,
      scale: { from: 2, to: 1 },
      duration: 400,
      ease: "Back.easeOut",
    });
    enter(this.scene, name);
  }

  /** `line` pops up across the screen and fades. */
  private call(line: string) {
    const { width, height } = this.scene.scale;
    this.shout.setText(line);
    this.shout.setPosition(Math.round(width / 2), Math.round(height / 3)).setAlpha(1);
    this.scene.tweens.add({
      targets: this.shout,
      scale: { from: 0, to: 1 },
      duration: 400,
      ease: "Back.easeOut",
    });
    this.scene.tweens.add({ targets: this.shout, alpha: 0, delay: 2000, duration: 400 });
  }

  private hide() {
    this.bar.setVisible(false);
    this.mark.setVisible(false);
    for (let i = 0; i < STARS; i++) this.stars[i].setVisible(false);
  }
}

/** A boss's new stance sounds where it asks something of the player; `woke`: he has just arrived. Returns the seconds the
 * night holds still for it. */
export function warn(
  { general: { state, slot }, place, horde, wichtel }: Night,
  woke: boolean,
  juice: Juice,
) {
  const voice = PLACES.indexOf(place);
  if (woke) {
    play("boss", voice);
    juice.shake(0.5, 8);
    return ENTRANCE;
  }
  if (state === "shout") {
    play("boss", voice);
    juice.shake(0.3, 6); // the King stomps between his phases
  } else if (state === "telegraph" || state === "charge") play(state, 0, horde.x[slot] - wichtel.x);
  return 0;
}
