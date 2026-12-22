import Phaser from "phaser";
import { CROUCH, FLY, RUN, aloft, dashLeft } from "./acts";
import { ROLL, lined, rolled } from "./apples";
import { APPLE, CHARGER, JUMPER, MAX } from "./horde";
import { SLICKS } from "./icers";
import type { Night } from "./night";
import { CORKS } from "./poppers";
import { MORE, MOST } from "./own";

const GROUND = -1e5 + 2; // on the snow, over the shadows
const DOTS = 8; // along a charger's line
const CORK_Y = 8; // px above the snow a cork flies, at the popgun
const FADE = 1; // s a patch of ice takes to melt away
const LIFT = 26; // px a jumper rises at the top of its hop

/** px above the snow jumper `act` s into its act is. */
export function lift(act: number) {
  return aloft(act) ? Math.sin((Math.PI * (act - CROUCH)) / FLY) * LIFT : 0;
}

/** Draws what the nights' own grumps warn of and send: a jumper's landing ring, a charger's and a toffee apple's line, corks and ice patches. */
export class Stunts {
  private readonly rings: Phaser.GameObjects.Image[];
  private readonly lines: Phaser.GameObjects.Image[];
  private readonly corks: Phaser.GameObjects.Image[];
  private readonly slicks: Phaser.GameObjects.Image[];

  constructor(scene: Phaser.Scene) {
    const pool = (size: number, key: string) =>
      Array.from({ length: size }, () => scene.add.image(0, 0, key).setDepth(GROUND).setVisible(false));
    this.slicks = pool(SLICKS, "slick");
    this.rings = pool(MOST[JUMPER] + MORE, "landing");
    this.lines = pool((Math.max(MOST[CHARGER], MOST[APPLE]) + MORE) * DOTS, "aim");
    this.corks = pool(CORKS, "popcork");
  }

  draw(n: Night, top: number) {
    const stopped = n.asleep || n.won;
    this.warn(n, stopped);
    const { corks } = n.poppers;
    for (let k = 0; k < CORKS; k++) {
      const y = Math.round(corks.y[k]);
      this.corks[k]
        .setVisible(corks.life[k] > 0 && !stopped)
        .setPosition(Math.round(corks.x[k]), y - CORK_Y)
        .setFlipX(corks.vx[k] < 0)
        .setDepth(y - top + 1);
    }
    const { left, x, y } = n.icers;
    for (let k = 0; k < SLICKS; k++)
      this.slicks[k]
        .setVisible(left[k] > 0)
        .setPosition(Math.round(x[k]), Math.round(y[k]))
        .setAlpha(Math.min(1, left[k] / FADE));
  }

  /** The landing ring of every jumper about to land, the line of every charger about to dash, and a toffee apple's until it is back. */
  private warn({ horde }: Night, stopped: boolean) {
    let ring = 0;
    let dot = 0;
    for (let i = 0; i < MAX && !stopped; i++) {
      if (!horde.grumpy(i)) continue;
      if (horde.kind[i] === JUMPER && horde.act[i] > 0 && horde.act[i] < CROUCH + FLY)
        this.land(ring++, i, horde);
      const long = line(horde, i);
      if (long > 0) this.line(DOTS * dot++, i, horde, long);
    }
    for (; ring < this.rings.length; ring++) this.rings[ring].setVisible(false);
    for (let k = DOTS * dot; k < this.lines.length; k++) this.lines[k].setVisible(false);
  }

  private land(k: number, i: number, { x, y, vx, vy, act }: Night["horde"]) {
    if (k >= this.rings.length) return;
    const left = Math.min(FLY, CROUCH + FLY - act[i]);
    this.rings[k]
      .setVisible(true)
      .setPosition(Math.round(x[i] + vx[i] * left), Math.round(y[i] + vy[i] * left));
  }

  /** Dots along slot i's way from where it set out, `long` s of it. */
  private line(k: number, i: number, { x, y, vx, vy, act, kind }: Night["horde"], long: number) {
    if (k >= this.lines.length) return;
    const gone = kind[i] === APPLE ? rolled(act[i]) : 0;
    for (let d = 0; d < DOTS; d++) {
      const s = ((d + 1) * long) / DOTS - gone; // s from now it passes this dot
      this.lines[k + d]
        .setVisible(true)
        .setPosition(Math.round(x[i] + vx[i] * s), Math.round(y[i] + vy[i] * s));
    }
  }
}

/** s of slot i's way to keep clear of: a charger about to dash, an apple until it is back; 0 for everyone else. */
function line({ kind, act }: Night["horde"], i: number) {
  if (kind[i] === CHARGER && dashLeft(act[i]) === RUN) return RUN;
  return kind[i] === APPLE && lined(act[i]) ? ROLL : 0;
}
