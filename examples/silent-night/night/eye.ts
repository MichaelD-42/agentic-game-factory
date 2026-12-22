import Phaser from "phaser";
import type { General } from "./general";
import type { Horde } from "./horde";
import { plateBottom } from "./hud";
import type { Night } from "./night";

const LERP = 0.12; // share of the gap the camera closes per 60 Hz frame
export const AIM_Y = 8; // px above the feet the camera centres on: the Wichtel's middle
const GLIDE = 0.05; // the same on a win, as it eases over to the General
const HEAD = 110; // px a boss stands tall, crown and all, and a little sky
const UP = 0.28; // share of the view it looks up at most for him: what comes from below stays in view
const SPOT = 0.6; // share of the way from the Wichtel to him it goes, so both stay in view

/** Where the night's camera looks: eased after the Wichtel, or on a win towards the boss. The scene rounds it into the
 * scroll, so every layer agrees. */
export class Eye {
  x: number;
  y: number;
  private readonly cam: Phaser.Cameras.Scene2D.Camera;

  constructor(cam: Phaser.Cameras.Scene2D.Camera, wx: number, wy: number) {
    this.cam = cam;
    this.x = wx - cam.width / 2;
    this.y = wy - AIM_Y - cam.height / 2;
  }

  /** One frame of easing after the Wichtel drawn at (x, y). */
  follow({ horde, general, won }: Night, x: number, y: number, delta: number) {
    const share = 1 - (1 - (won ? GLIDE : LERP)) ** (delta / 16.67); // the same trail at any display rate
    const toX = won ? Phaser.Math.Linear(x, horde.x[general.slot], SPOT) : x;
    const toY = won ? Phaser.Math.Linear(y, horde.y[general.slot], SPOT) : y;
    this.x = Phaser.Math.Linear(this.x, toX - this.cam.width / 2, share);
    this.y = Phaser.Math.Linear(
      this.y,
      toY - AIM_Y - this.cam.height / 2 - (won ? 0 : this.over(horde, general, x, y)),
      share,
    );
  }

  /** px it looks up further, so the head of a boss over the Wichtel shows under the strip. */
  private over(horde: Horde, { slot }: General, x: number, y: number) {
    if (slot < 0 || Math.abs(horde.x[slot] - x) > this.cam.width / 2) return 0;
    const up = y - horde.y[slot]; // px he stands above the Wichtel
    if (up > this.cam.height * 0.75) return 0; // still out of view
    return Phaser.Math.Clamp(
      up + HEAD + plateBottom(this.cam.width) - AIM_Y - this.cam.height / 2,
      0,
      UP * this.cam.height,
    );
  }
}
