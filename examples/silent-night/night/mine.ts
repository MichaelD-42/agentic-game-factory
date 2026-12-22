import type Phaser from "phaser";
import { onBelt } from "./belts";
import { Mannequin } from "./mannequin";

const ASIDE = 46; // px beside the start he stands
const BACK = 26; // px behind it, so the first look is still the Wichtel
const GREETS = 110; // px from him he waves
const WAVE = 5; // times a second
const HOP = 2; // px he bobs as he does
const EDGE = 60; // px outside the view he still draws

/** The child's snowman beside every night's start, and again wherever the ground repeats: he waves as the Wichtel passes. Looks only. */
export class Mine {
  readonly figure: Mannequin; // read by tests
  private readonly period: number;
  private readonly x: number;
  private y: number;

  constructor(scene: Phaser.Scene, wears: readonly number[], x: number, y: number, period: number) {
    this.figure = new Mannequin(scene, wears);
    this.period = period;
    this.x = x + ASIDE;
    this.y = y - BACK;
    while (onBelt(this.x, this.y) !== 0) this.y--; // the factory's belts would run under him; elsewhere a few px change nothing
  }

  /** `blocked`: whether a house or its sleigh stands where he would. */
  draw(
    { scrollX, scrollY, width, height }: Phaser.Cameras.Scene2D.Camera,
    wx: number,
    wy: number,
    time: number,
    blocked: (x: number, y: number) => boolean,
  ) {
    const x = Math.round(this.x + Math.round((wx - this.x) / this.period) * this.period);
    const y = Math.round(this.y + Math.round((wy - this.y) / this.period) * this.period);
    const seen =
      x > scrollX - EDGE && x < scrollX + width + EDGE && y > scrollY && y < scrollY + height + EDGE;
    this.figure.show(seen && !blocked(x, y));
    if (!seen) return;
    const near = Math.hypot(x - wx, y - wy) < GREETS;
    const up = near && Math.floor(time * WAVE) % 2 === 0;
    this.figure.place(x, y - (up ? HOP : 0), y - scrollY, up);
  }
}
