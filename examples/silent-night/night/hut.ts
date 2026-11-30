import Phaser from "phaser";
import { HOLD, type Chimney } from "./chimneys";
import { PLATE_BOTTOM, PLATE_RIGHT } from "./hud";

const PUFFS = 4;
const RISE = 18; // px a puff of smoke climbs before it fades
const PUFF_RATE = 0.5; // puff cycles a second
const CHIMNEY_X = 7; // px from the door to the chimney's middle
const CHIMNEY_Y = 32; // px from the spot up to the chimney top
const HALF = 16; // px: half the hut's width
const STEP = 4; // px from the spot up to the door: he stands in front of the hut, not on it
const BELOW = 10; // px under his feet the warm bar shows, just below the ring: above his cap it sat on the roof
const EDGE = 20; // px the arrow keeps from the screen's edge: clear of the clock
const NUDGE = 2; // px the arrow bobs towards the hut
const NUDGE_RATE = 6; // rad a second
const WARM = Array.from({ length: 8 }, (_, fill) => `warm-${fill}`); // texture keys by eighths filled, made once

/** Draws the chimney's hut with its smoke, the warm bar while he stands in it, and an arrow at the screen's edge to it. */
export class Hut {
  private readonly hut: Phaser.GameObjects.Image;
  private readonly spot: Phaser.GameObjects.Image;
  private readonly puffs: Phaser.GameObjects.Image[] = [];
  private readonly bar: Phaser.GameObjects.Image;
  private readonly arrow: Phaser.GameObjects.Image;

  constructor(scene: Phaser.Scene) {
    this.hut = scene.add.image(0, 0, "hut").setOrigin(0.5, 1).setVisible(false);
    this.spot = scene.add
      .image(0, 0, "spot")
      .setDepth(-1e5 + 2)
      .setVisible(false); // on the snow, under every footprint
    for (let i = 0; i < PUFFS; i++) this.puffs.push(scene.add.image(0, 0, "smoke").setVisible(false));
    this.bar = scene.add.image(0, 0, "warm-1").setVisible(false);
    this.arrow = scene.add.image(0, 0, "arrow").setScrollFactor(0).setDepth(1e5).setVisible(false);
  }

  /** (x, y) is where the Wichtel is drawn this frame. */
  draw(c: Chimney, x: number, y: number, cam: Phaser.Cameras.Scene2D.Camera, time: number) {
    const top = cam.scrollY;
    const hx = Math.round(c.x);
    const hy = Math.round(c.y);
    // The last delivered hut stays, its candle out, until the next one lights.
    this.hut
      .setVisible(c.lit || c.delivered > 0)
      .setTexture(c.lit ? "hut-lit" : "hut")
      .setPosition(hx, hy - STEP)
      .setDepth(hy - STEP - top);
    this.spot.setVisible(c.lit).setPosition(hx, hy);
    for (let i = 0; i < PUFFS; i++) {
      const rise = (time * PUFF_RATE + i / PUFFS) % 1;
      this.puffs[i]
        .setVisible(c.lit)
        .setPosition(
          Math.round(hx + CHIMNEY_X + Math.sin((time + i) * 2) * 2),
          Math.round(hy - CHIMNEY_Y - rise * RISE),
        )
        .setAlpha(1 - rise)
        .setDepth(hy - top);
    }
    const warming = c.lit && c.held > 0;
    this.bar.setVisible(warming);
    if (warming)
      this.bar
        .setTexture(WARM[Phaser.Math.Clamp(Math.floor((c.held / HOLD) * 8), 1, 7)])
        .setPosition(x, y + BELOW)
        .setDepth(1e5 - 2);
    this.point(c, cam, time);
  }

  /** While the lit hut is off screen, the arrow sits on the screen's edge in its direction, in eight steps so the pixels stay square. */
  private point(c: Chimney, cam: Phaser.Cameras.Scene2D.Camera, time: number) {
    const sx = c.x - cam.scrollX;
    const sy = c.y - CHIMNEY_Y / 2 - cam.scrollY;
    // Off once no part of the hut, from the ring up to the chimney top, is in view.
    const off = sx < -HALF || sx > cam.width + HALF || sy < -CHIMNEY_Y / 2 || sy > cam.height + CHIMNEY_Y / 2;
    this.arrow.setVisible(c.lit && off);
    if (!c.lit || !off) return;
    const dx = sx - cam.width / 2;
    const dy = sy - cam.height / 2;
    const t = Math.min((cam.width / 2 - EDGE) / Math.abs(dx), (cam.height / 2 - EDGE) / Math.abs(dy));
    const nudge = (NUDGE * (Math.sin(time * NUDGE_RATE) + 1)) / 2 / Math.hypot(dx, dy);
    const k = Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) & 7; // eighths of a turn, clockwise from right
    const ax = Math.round(cam.width / 2 + dx * (t + nudge));
    const ay = Math.round(cam.height / 2 + dy * (t + nudge));
    const underPlate = ax < PLATE_RIGHT + EDGE / 2 && ay < PLATE_BOTTOM + EDGE / 2; // never over the mugs
    this.arrow
      .setTexture(k % 2 === 0 ? "arrow" : "arrow-diag")
      .setAngle((k - (k % 2)) * 45)
      .setPosition(ax, underPlate ? PLATE_BOTTOM + EDGE / 2 : ay);
  }
}
