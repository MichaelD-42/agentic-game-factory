import Phaser from "phaser";
import { GENERAL, MAX, NUTCRACKER, type Horde } from "./horde";
import type { Juice } from "./juice";
import type { General } from "./general";
import type { Night } from "./night";
import { LOOKS, STEPS } from "./humbugs";

const WADDLE = 0.2; // s per waddle frame
const BAR_Y = 15; // px above the feet the grump bar floats, just over the head
const BARS = Array.from({ length: 8 }, (_, fill) => `bar-${fill}`); // texture keys by eighths filled, made once
const looks = (key: string) => [`${key}-0`, `${key}-1`, `${key}-0-calm`, `${key}-1-calm`]; // two grumpy frames, then two calm
const NUTS = ["nut", "nut-side", "guard", "guard-side"].map(looks);
const GUARD = 24; // grump points from which a nutcracker is of the black guard: minute three on
const STEP = 9; // grump points per step of a Humbug's toughness: a minute or two each
const HUMBUGS = Array.from({ length: LOOKS }, (_, look) =>
  Array.from({ length: STEPS }, (_, step) => looks(`humbug-${look}-${step}`)),
);
const MARCHING = ["grumpy", "blink", "chomp"].map((face) =>
  [0, 1, 2].map((legs) => `general-${face}-${legs}`),
);
const LEGS = [1, 0, 2, 0]; // his march: left boot up, down, right up, down
const MOODS = [0, 0, 0, 0, 1, 0, 0, 2, 0, 2, 0, 0, 0, 0, 1, 2]; // the face he makes every quarter second: grumpy, a blink, a snap of the jaw
const STOMPS = ["general-chomp-1", "general-grumpy-0", "general-chomp-2", "general-grumpy-0"]; // he telegraphs
const LEANING = ["general-lean-0", "general-lean-1"];
const REELING = ["general-dizzy-0", "general-dizzy-1"];
const WAVES = ["calm-0", "calm-0", "calm-1", "calm-2", "calm-1", "calm-2"].map((pose) => `general-${pose}`);
const BLINK = 0.1; // s per red blink while the General telegraphs
const GLITTER = 10; // sparks a calmed grump bursts into
const BOSS_GLITTER = 60;

/** Draws the horde: one image per pool slot, made once, shown while its Humbug is alive. */
export class Crowd {
  private readonly images: Phaser.GameObjects.Image[] = [];
  private readonly shadows: Phaser.GameObjects.Image[] = [];
  private readonly bars: Phaser.GameObjects.Image[] = [];
  private readonly smiled = new Uint8Array(MAX); // slots whose calming has burst
  private readonly juice: Juice;

  constructor(scene: Phaser.Scene, juice: Juice) {
    this.juice = juice;
    for (let i = 0; i < MAX; i++) {
      this.shadows.push(
        scene.add
          .image(0, 0, "shadow")
          .setAlpha(0.6)
          .setDepth(-1e5 + 1),
      );
      this.images.push(scene.add.image(0, 0, "humbug-0-0-0").setOrigin(0.5, 1));
      this.bars.push(scene.add.image(0, 0, "bar-1").setVisible(false));
    }
  }

  // shortcut: Humbugs draw at the last step's position, not interpolated; fine at 60 Hz, add prev arrays if they judder at 120 Hz.
  draw(n: Night, wx: number, time: number, top: number) {
    const { horde, general } = n;
    for (let i = 0; i < MAX; i++) {
      const image = this.images[i];
      const bar = this.bars[i];
      const boss = horde.kind[i] === GENERAL;
      const hurt = !boss && horde.grumpy(i) && horde.grump[i] < horde.full[i]; // the General's bar is the HUD's
      image.setVisible(horde.alive[i] === 1);
      this.shadows[i].setVisible(horde.alive[i] === 1);
      bar.setVisible(hurt);
      if (!horde.alive[i]) continue;
      const x = Math.round(horde.x[i]);
      const y = Math.round(horde.y[i]);
      const frame = (Math.floor(time / WADDLE) + i) % 2; // neighbours out of step, so a crowd shuffles
      const calm = horde.calm[i] > 0;
      image
        .setPosition(x, y)
        .setTexture(texture(n, i, frame, calm, time))
        .setFlipX(flipped(n, i, calm ? x < wx : x > wx)) // a calm one faces the way it waddles, away from him
        .setDepth(y - top);
      tint(image, boss && !calm && warning(general, time), horde.flash[i] > 0);
      this.smile(i, calm, boss);
      if (hurt)
        bar
          .setPosition(x, y - BAR_Y)
          .setTexture(BARS[Math.min(7, Math.max(1, Math.round((8 * horde.grump[i]) / horde.full[i])))])
          .setDepth(y - top + 0.5);
      this.shadows[i].setPosition(x, y).setTexture(boss ? "shadow-big" : "shadow");
    }
  }

  /** Glitter from slot i's middle, once as it calms. */
  private smile(i: number, calm: boolean, boss: boolean) {
    const image = this.images[i];
    if (calm && !this.smiled[i])
      this.juice.burst(image.x, image.y - image.height / 2, boss ? BOSS_GLITTER : GLITTER);
    this.smiled[i] = calm ? 1 : 0;
  }
}

/** Slot i's look this frame: its own waddle by how tough it is, a nutcracker's march, or the General's stance. */
function texture({ horde, general }: Night, i: number, frame: number, calm: boolean, time: number) {
  if (horde.kind[i] === GENERAL) return look(general, time, calm);
  return (horde.kind[i] === NUTCRACKER ? soldier(horde, i) : humbug(horde, i))[frame + (calm ? 2 : 0)];
}

function soldier(horde: Horde, i: number) {
  return NUTS[(sideways(horde, i) ? 1 : 0) + (horde.full[i] >= GUARD ? 2 : 0)];
}

function humbug({ full }: Horde, i: number) {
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
  if (general.state === "telegraph") return cycle(STOMPS, time, 0.1);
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
