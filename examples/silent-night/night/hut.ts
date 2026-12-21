import { t } from "../lang";
import Phaser from "phaser";
import { Arrow, OVER, ROUND } from "./arrow";
import { DELIVERIES, HOLD, type Chimney } from "./chimneys";
import { BACK_X, BACK_Y } from "./figure";
import { plateBottom } from "./hud";
import { CHEER, type Night } from "./night";
import { STYLE } from "./sleepy";
import { Wreck } from "./wreck";

const PUFFS = 4;
const RISE = 18; // px a puff of smoke climbs before it fades
const PUFF_RATE = 0.5; // puff cycles a second
export const CHIMNEY_X = 7; // px from the door to the chimney's middle
export const CHIMNEY_Y = 32; // px from the spot up to the chimney top
const BEHIND = 0.45; // how much of the house shows while he stands behind it, in its ring
const HALF = 16; // px: half the hut's width
const SLEIGH_UP = 10; // px from the present's foot up to its middle, where the arrow aims
const SLEIGH_HALF = 10; // px: half its width
const STEP = 4; // px from the spot up to the door: he stands in front of the hut, not on it
const BELOW = 14; // px under his feet the warm bar's middle sits, just below the ring: above his cap it sat on the roof
const BAR_W = 44; // px the full warm bar is wide, wider than the hut, or nobody saw it fill
const BAR_H = 6;
const INSET = 4; // px the first night's line keeps from the view's edges
const BESIDE = ROUND + 1; // px between it and the badge's middle
const TELL = 18; // px over the marker's tip the first hut's line sits, clear of its bob
const ASIDE = -10; // px beside the door the child stands, clear of the ring he delivers in
const BLINK = 2; // times a second a delivered house's lights change
const FLASH = 0.12; // s the hut flashes as a gift lands
const LOB = 16; // px the gift rises over its way into the chimney
const HAPPY = ["child-0", "child-1"];
const GREET = 150; // px from him the child comes out and waves
const DECKED = ["hut-decked-0", "hut-decked-1"]; // its two blinks

/** Draws the chimney's hut with its smoke, its crashed sleigh, the warm bar while he stands in it, the delivered houses with their lights up, and the way to the sleigh, the hut, then the General. */
export class Hut {
  private readonly hut: Phaser.GameObjects.Image;
  private readonly decked: Phaser.GameObjects.Image[] = []; // the houses delivered to
  readonly folk: Phaser.GameObjects.Image[] = []; // the child at each one's door, waving to him, read by tests
  private readonly warmth: Phaser.GameObjects.Image[] = []; // the light round each on the snow
  private readonly spot: Phaser.GameObjects.Image;
  private readonly glow: Phaser.GameObjects.Image;
  private readonly gift: Phaser.GameObjects.Image; // on its way into the chimney
  private readonly puffs: Phaser.GameObjects.Image[] = [];
  private readonly bar: Phaser.GameObjects.Container;
  private readonly fill: Phaser.GameObjects.Image;
  private readonly arrow: Arrow;
  readonly wreck: Wreck; // read by tests
  private readonly tell?: Phaser.GameObjects.Text; // what to do there, over the first sleigh, then its hut

  /** `teach`: before the first won night, the first sleigh and hut say what to do there. */
  constructor(scene: Phaser.Scene, teach: boolean) {
    this.wreck = new Wreck(scene);
    this.hut = scene.add.image(0, 0, "hut-lit").setOrigin(0.5, 1).setVisible(false);
    const light = () =>
      scene.add
        .image(0, 0, "glow")
        .setBlendMode(Phaser.BlendModes.ADD) // light brightens the snow; mixed in, it reads as mud
        .setDepth(-1e5 - 1) // on the snow, under the shadows and footprints
        .setVisible(false);
    this.glow = light();
    for (let k = 0; k < DELIVERIES; k++) {
      this.warmth.push(light());
      this.decked.push(scene.add.image(0, 0, DECKED[0]).setOrigin(0.5, 1).setVisible(false));
      this.folk.push(scene.add.image(0, 0, HAPPY[0]).setOrigin(0.5, 1).setVisible(false));
    }
    this.gift = scene.add.image(0, 0, "gift").setVisible(false);
    this.spot = scene.add
      .image(0, 0, "spot")
      .setDepth(-1e5 + 2)
      .setVisible(false); // on the snow, under every footprint
    for (let i = 0; i < PUFFS; i++) this.puffs.push(scene.add.image(0, 0, "smoke").setVisible(false));
    const strip = (w: number, h: number, color: number) =>
      scene.add
        .image(-w / 2, 0, "__WHITE")
        .setOrigin(0, 0.5)
        .setDisplaySize(w, h)
        .setTint(color);
    this.fill = strip(BAR_W, BAR_H, 0xfde68a);
    this.bar = scene.add
      .container(0, 0, [
        strip(BAR_W + 4, BAR_H + 4, 0xeef4f8),
        strip(BAR_W + 2, BAR_H + 2, 0x10141c),
        this.fill,
        scene.add.image(-BAR_W / 2 - 8, 0, "gift"),
      ])
      .setDepth(1e5 - 2)
      .setVisible(false);
    this.arrow = new Arrow(scene);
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
    this.hut
      .setVisible(c.lit)
      .setPosition(hx, hy - STEP)
      .setDepth(hy - STEP - top)
      .setAlpha(y < hy - STEP && Math.abs(x - hx) < HALF ? BEHIND : 1);
    this.glow.setVisible(c.lit).setPosition(hx, hy);
    this.deck(n, top, time);
    this.deliver(n, x, y, top);
    this.spot.setVisible(c.lit).setPosition(hx, hy);
    this.wreck.draw(c, top, time);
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
    if (warming) {
      this.bar.setPosition(x, y + BELOW);
      this.fill.setDisplaySize(Math.ceil((c.held / HOLD) * BAR_W), BAR_H);
    }
    this.point(n);
    this.teach(c, cam);
  }

  /** The first night's line over the marker on the sleigh, then the hut; beside the badge while that goal is outside the view. */
  private teach(c: Chimney, cam: Phaser.Cameras.Scene2D.Camera) {
    if (!this.tell) return;
    this.tell
      .setVisible(c.lit && c.delivered === 0)
      .setText(t(c.carrying ? "Stand in\nthe ring" : "Fetch the\nsleigh's gift")); // re-renders only on a change
    const { width, height } = this.tell;
    const { disc: arrow } = this.arrow;
    const beside = arrow.y < cam.height / 2 ? BESIDE + height : -BESIDE; // below an arrow at the top, else above it
    const x = arrow.visible ? arrow.x : c.goalX - cam.scrollX;
    const y = arrow.visible
      ? arrow.y + beside
      : c.goalY - cam.scrollY - OVER[c.carrying ? "house" : "gift"] - TELL;
    const side = width / 2 + INSET;
    this.tell.setPosition(
      Math.round(cam.scrollX + Phaser.Math.Clamp(x, side, cam.width - side)),
      Math.round(cam.scrollY + Phaser.Math.Clamp(y, plateBottom(cam.width) + height, cam.height - INSET)),
    );
  }

  /** Every house delivered to stands decorated for the rest of the night; the last flashes as its gift lands. */
  private deck({ chimney: c, cheer, wichtel: w }: Night, top: number, time: number) {
    const texture = DECKED[Math.floor(time * BLINK) % DECKED.length];
    for (let k = 0; k < c.delivered; k++) {
      const x = Math.round(c.doneX[k]);
      const y = Math.round(c.doneY[k]);
      this.warmth[k].setVisible(true).setPosition(x, y);
      const house = this.decked[k].setVisible(true).setTexture(texture);
      house.setPosition(x, y - STEP).setDepth(y - STEP - top);
      if (k === c.delivered - 1 && cheer > CHEER - FLASH)
        house.setTint(0xfde68a).setTintMode(Phaser.TintModes.FILL);
      else house.clearTint();
      const beat = Math.floor(time * 5) % 2;
      this.folk[k]
        .setVisible(Math.hypot(x - w.x, y - w.y) < GREET)
        .setTexture(HAPPY[beat])
        .setPosition(x + ASIDE, y + 1 - beat * 2)
        .setDepth(y + 1 - top);
    }
  }

  /** The gift flies from his back at (x, y) into the chimney. */
  private deliver({ chimney: c, wichtel: w, asleep }: Night, x: number, y: number, top: number) {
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

  /** Where the way leads: the sleigh, once he carries its gift the lit hut, and at last the grumpy General. */
  private point({ chimney: c, general: g, horde, asleep }: Night) {
    const { carrying } = c;
    if (c.lit)
      this.arrow.point(
        c.goalX,
        c.goalY,
        carrying ? HALF : SLEIGH_HALF,
        carrying ? CHIMNEY_Y / 2 : SLEIGH_UP,
        carrying ? "house" : "gift",
      );
    else if (g.slot >= 0 && horde.grumpy(g.slot) && !asleep)
      this.arrow.point(horde.x[g.slot], horde.y[g.slot], g.width / 2, g.height / 2, "boss"); // half his size
    else this.arrow.hide();
  }
}
