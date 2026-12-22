import type Phaser from "phaser";
import type { Ground } from "../home/nights";
import { onBelt } from "./belts";
import { offIce, onIce } from "./ice";
import type { Night } from "./night";
import type { Shades } from "./shades";
import { Stage, type Tale } from "./stagecraft";
import { TALES } from "./tales";

const FIRST = 9; // s into the night
const AHEAD = 0.6; // rad either side of his way
const LOST = 1.9; // rings from him it is left behind
const DEEP = 16; // px of ground it takes to the front and back
const IN = 34; // px inside the view its middle is before it plays, so nobody misses the start
const FRONT = 76; // px before it a tree would hide it

/** The place's little scene, set up outside the view ahead of him; it plays once as he comes by, and again further on. Looks
 * only: it stands where no house, belt or shore is, and grumps walk through it. */
export class Vignette {
  readonly stage: Stage; // read by tests
  stands = false; // read by tests
  t = 0; // s it has played, read by tests
  private readonly tale: Tale;
  private readonly ground: Ground;
  private last = 0;

  constructor(scene: Phaser.Scene, ground: Ground, shades: Shades) {
    this.ground = ground;
    this.tale = TALES[ground];
    this.stage = new Stage(scene, this.tale.cast, shades);
  }

  /** `blocked`: whether a house or its sleigh stands there. */
  draw(
    n: Night,
    cam: Phaser.Cameras.Scene2D.Camera,
    time: number,
    blocked: (x: number, y: number) => boolean,
  ) {
    const { stage, tale } = this;
    const { wichtel: w, ring, clock } = n;
    const dt = Math.min(0.1, Math.max(0, time - this.last));
    this.last = time;
    const lost = Math.hypot(stage.x - w.x, stage.y - w.y) > LOST * ring || blocked(stage.x, stage.y);
    if (this.stands && lost) {
      this.stands = false;
      stage.hide();
    }
    if (!this.stands) {
      if (clock > FIRST && n.general.slot < 0) this.seek(w, ring, blocked); // the boss has the stage to himself
      return;
    }
    if (this.t > 0 || inside(cam, stage)) this.t += dt;
    stage.top = cam.scrollY;
    stage.wx = w.x;
    stage.wy = w.y;
    tale.play(stage, Math.min(this.t, tale.long));
  }

  /** Whether a tree at (x, y) would stand in it or hide it. */
  covers(x: number, y: number) {
    const dy = y - this.stage.y;
    return this.stands && Math.abs(x - this.stage.x) < this.tale.wide + 14 && dy > -DEEP - 8 && dy < FRONT;
  }

  /** One spot a frame, until one fits. */
  private seek(
    { x, y, prevX, prevY }: Night["wichtel"],
    ring: number,
    blocked: (x: number, y: number) => boolean,
  ) {
    const still = x === prevX && y === prevY;
    const lot = Math.random() * 2 - 1;
    const angle = still ? lot * Math.PI : Math.atan2(y - prevY, x - prevX) + lot * AHEAD;
    const far = ring + this.tale.wide + Math.random() * 60;
    const at = [Math.round(x + Math.cos(angle) * far), Math.round(y + Math.sin(angle) * far)] as const;
    if (blocked(...at) || !this.fits(...at)) return;
    [this.stage.x, this.stage.y] = at;
    this.stands = true;
    this.t = 0;
  }

  /** All of its ground on the lake's ice, or off ice and belts. */
  fits(x: number, y: number) {
    const { wide } = this.tale;
    for (let dx = -wide; dx <= wide; dx += 8)
      for (let dy = -DEEP; dy <= DEEP; dy += 8) {
        if (this.ground === "lake" && !onIce(x + dx, y + dy)) return false;
        if (this.ground === "factory" && onBelt(x + dx, y + dy) !== 0) return false;
      }
    return this.ground !== "castle" || offIce(x, y + DEEP, 2 * wide, 2 * DEEP);
  }
}

const inside = (
  { scrollX, scrollY, width, height }: Phaser.Cameras.Scene2D.Camera,
  { x, y }: { x: number; y: number },
) => x > scrollX + IN && x < scrollX + width - IN && y > scrollY + IN && y < scrollY + height - IN / 2;
