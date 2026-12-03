import Phaser from "phaser";
import { HOLD, type Chimney } from "./chimneys";
import { BACK_X, BACK_Y } from "./figure";
import { PLATE_BOTTOM } from "./hud";
import { CHEER, type Night } from "./night";
import { STYLE } from "./sleepy";

const PUFFS = 4;
const RISE = 18; // px a puff of smoke climbs before it fades
const PUFF_RATE = 0.5; // puff cycles a second
export const CHIMNEY_X = 7; // px from the door to the chimney's middle
export const CHIMNEY_Y = 32; // px from the spot up to the chimney top
const HALF = 16; // px: half the hut's width
const SLEIGH_UP = 7; // px from the sleigh's foot up to its middle, where the arrow aims
const SLEIGH_HALF = 12; // px: half the sleigh's width
const STEP = 4; // px from the spot up to the door: he stands in front of the hut, not on it
const BELOW = 10; // px under his feet the warm bar shows, just below the ring: above his cap it sat on the roof
const EDGE = 20; // px the arrow keeps from the screen's edge
const NUDGE = 2; // px the arrow bobs towards the hut
const NUDGE_RATE = 6; // rad a second
const INSET = 4; // px the first night's line keeps from the view's edges
const BESIDE = 10; // px between it and the arrow
const TELL_Y = 46; // px above the spot the first hut's line sits, over its smoke
const TELL_SLEIGH = 20; // px above the sleigh's foot its line sits
const FLASH = 0.12; // s the hut flashes as a gift lands
const LOB = 16; // px the gift rises over its way into the chimney
const WARM = Array.from({ length: 8 }, (_, fill) => `warm-${fill}`); // texture keys by eighths filled, made once

/** Draws the chimney's hut with its smoke, its crashed sleigh, the warm bar while he stands in it, and an arrow at the screen's edge to the sleigh, then the hut. */
export class Hut {
  private readonly hut: Phaser.GameObjects.Image;
  private readonly last: Phaser.GameObjects.Image; // the hut delivered before this one
  private readonly spot: Phaser.GameObjects.Image;
  private readonly glow: Phaser.GameObjects.Image;
  private readonly gift: Phaser.GameObjects.Image; // on its way into the chimney
  private readonly puffs: Phaser.GameObjects.Image[] = [];
  private readonly bar: Phaser.GameObjects.Image;
  private readonly arrow: Phaser.GameObjects.Image;
  private readonly sleigh: Phaser.GameObjects.Image;
  private readonly sleighSpot: Phaser.GameObjects.Image;
  private readonly tell?: Phaser.GameObjects.Text; // what to do there, over the first sleigh, then its hut

  /** `teach`: before the first won night, the first sleigh and hut say what to do there. */
  constructor(scene: Phaser.Scene, teach: boolean) {
    this.sleighSpot = scene.add
      .image(0, 0, "spot")
      .setDepth(-1e5 + 2)
      .setVisible(false); // the hut's glow, so the wreck reads as a goal
    this.sleigh = scene.add.image(0, 0, "sleigh").setOrigin(0.5, 1).setVisible(false);
    this.hut = scene.add.image(0, 0, "hut").setOrigin(0.5, 1).setVisible(false);
    this.last = scene.add.image(0, 0, "hut").setOrigin(0.5, 1).setVisible(false);
    this.glow = scene.add
      .image(0, 0, "glow")
      .setBlendMode(Phaser.BlendModes.ADD) // light brightens the snow; mixed in, it reads as mud
      .setDepth(-1e5 - 1) // on the snow, under the shadows and footprints
      .setVisible(false);
    this.gift = scene.add.image(0, 0, "gift").setVisible(false);
    this.spot = scene.add
      .image(0, 0, "spot")
      .setDepth(-1e5 + 2)
      .setVisible(false); // on the snow, under every footprint
    for (let i = 0; i < PUFFS; i++) this.puffs.push(scene.add.image(0, 0, "smoke").setVisible(false));
    this.bar = scene.add.image(0, 0, "warm-1").setVisible(false);
    this.arrow = scene.add.image(0, 0, "arrow").setScrollFactor(0).setDepth(1e5).setVisible(false);
    if (teach)
      this.tell = scene.add
        .text(0, 0, "", {
          ...STYLE,
          color: "#fde68a",
          align: "center",
          lineSpacing: 2,
          backgroundColor: "#0b1118", // a plate, so the line reads over firs and snow
          padding: { x: 3, y: 3 },
        })
        .setOrigin(0.5, 1)
        .setDepth(1e5 - 1)
        .setVisible(false);
  }

  /** (x, y) is where the Wichtel is drawn this frame. */
  draw(n: Night, x: number, y: number, cam: Phaser.Cameras.Scene2D.Camera, time: number) {
    const c = n.chimney;
    const top = cam.scrollY;
    const hx = Math.round(c.x);
    const hy = Math.round(c.y);
    // The last delivered hut stays, its candle out.
    this.hut
      .setVisible(c.lit || c.delivered > 0)
      .setTexture(c.lit ? "hut-lit" : "hut")
      .setPosition(hx, hy - STEP)
      .setDepth(hy - STEP - top);
    this.glow.setVisible(c.lit).setPosition(hx, hy);
    this.deliver(n, x, y, top);
    this.spot.setVisible(c.lit).setPosition(hx, hy);
    const sx = Math.round(c.sleighX);
    const sy = Math.round(c.sleighY);
    this.sleigh
      .setVisible(c.lit)
      .setTexture(c.carrying ? "sleigh-empty" : "sleigh")
      .setPosition(sx, sy)
      .setDepth(sy - top);
    this.sleighSpot.setVisible(c.lit && !c.carrying).setPosition(sx, sy);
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
    this.teach(c, cam);
  }

  /** The first night's line over the sleigh, then the hut; beside the arrow while that goal is outside the view. */
  private teach(c: Chimney, cam: Phaser.Cameras.Scene2D.Camera) {
    if (!this.tell) return;
    this.tell
      .setVisible(c.lit && c.delivered === 0)
      .setText(c.carrying ? "Stand in\nthe ring" : "Fetch the\nsleigh's gift"); // re-renders only on a change
    const { width, height } = this.tell;
    const { arrow } = this;
    const beside = arrow.y < cam.height / 2 ? BESIDE + height : -BESIDE; // below an arrow at the top, else above it
    const x = arrow.visible ? arrow.x : c.goalX - cam.scrollX;
    const y = arrow.visible ? arrow.y + beside : c.goalY - cam.scrollY - (c.carrying ? TELL_Y : TELL_SLEIGH);
    const side = width / 2 + INSET;
    this.tell.setPosition(
      Math.round(cam.scrollX + Phaser.Math.Clamp(x, side, cam.width - side)),
      Math.round(cam.scrollY + Phaser.Math.Clamp(y, PLATE_BOTTOM + height, cam.height - INSET)),
    );
  }

  /** The gift flies from his back at (x, y) into the chimney, and the hut flashes as it lands. */
  private deliver({ chimney: c, wichtel: w, cheer, asleep }: Night, x: number, y: number, top: number) {
    this.last
      .setVisible(c.lit && c.delivered > 0)
      .setPosition(Math.round(c.lastX), Math.round(c.lastY) - STEP)
      .setDepth(Math.round(c.lastY) - STEP - top);
    if (cheer > CHEER - FLASH) this.hut.setTint(0xfde68a).setTintMode(Phaser.TintModes.FILL);
    else this.hut.clearTint();
    const t = asleep ? 0 : c.tossed; // a stopped night leaves no gift hanging in the air
    this.gift.setVisible(t > 0);
    if (t === 0) return;
    this.gift
      .setPosition(
        Math.round(Phaser.Math.Linear(x - w.facing * BACK_X, c.x + CHIMNEY_X, t)),
        Math.round(Phaser.Math.Linear(y - BACK_Y * 2, c.y - CHIMNEY_Y, t) - Math.sin(Math.PI * t) * LOB),
      )
      .setDepth(y - top + 2);
  }

  /** While the sleigh, or once he carries its gift the lit hut, is off screen, the arrow sits on the screen's edge in its direction, in eight steps so the pixels stay square. */
  private point(c: Chimney, cam: Phaser.Cameras.Scene2D.Camera, time: number) {
    const up = c.carrying ? CHIMNEY_Y / 2 : SLEIGH_UP;
    const sx = c.goalX - cam.scrollX;
    const sy = c.goalY - up - cam.scrollY;
    // Off once no part of the target, from its foot up to its top, is in view.
    const half = c.carrying ? HALF : SLEIGH_HALF;
    const off = sx < -half || sx > cam.width + half || sy < -up || sy > cam.height + up;
    this.arrow.setVisible(c.lit && off);
    if (!c.lit || !off) return;
    const dx = sx - cam.width / 2;
    const dy = sy - cam.height / 2;
    const top = PLATE_BOTTOM + EDGE / 2; // the HUD owns the band above: the arrow clears the mugs and the clock
    const t = Math.min(
      (cam.width / 2 - EDGE) / Math.abs(dx),
      (dy < 0 ? cam.height / 2 - top : cam.height / 2 - EDGE) / Math.abs(dy),
    );
    const nudge = (NUDGE * (Math.sin(time * NUDGE_RATE) + 1)) / 2 / Math.hypot(dx, dy);
    const k = Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) & 7; // eighths of a turn, clockwise from right
    const ax = Math.round(cam.width / 2 + dx * (t + nudge));
    const ay = Math.round(cam.height / 2 + dy * (t + nudge));
    this.arrow
      .setTexture(k % 2 === 0 ? "arrow" : "arrow-diag")
      .setAngle((k - (k % 2)) * 45)
      .setPosition(ax, ay);
  }
}
