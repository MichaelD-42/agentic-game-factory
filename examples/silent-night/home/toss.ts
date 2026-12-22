import type Phaser from "phaser";
import { type Grump, nose } from "./crowd";

const HANDS = { x: 126, y: 156 }; // px in the friends' scene the cookie leaves his flung-up mitten
const FED = [12, 9, 13, 7, 10]; // the crowd's grumps he throws at, the ones no edge hides, in turn
const THROW = 3000; // ms between two throws
const DRAWN = 380; // ms his arm is back before it flies up
const UP = 320; // ms it stays there
const FLIGHT = 900;
const ARC = 62; // px the cookie climbs over a straight line
const BREATH = 460; // ms a frame of his breathing shows
const BREATHS = [0, 1, 2, 1, 0, 3];
const BLINK = 4; // his frames after the breathing
const BACK = 5;
const FLUNG = 6;

type Image = Phaser.GameObjects.Image;

/** The title's Wichtel breathes, blinks, and throws a cookie at one grump after another: whom it hits turns pink and hops and waves. Once all
 * of them smile, the next throw finds them grumpy again. */
export class Toss {
  readonly fed: Grump[]; // read by tests
  private readonly scene: Phaser.Scene;
  private readonly world: Phaser.GameObjects.Container;
  private readonly friends: Phaser.GameObjects.Container;
  private readonly wichtel: Image;
  private readonly cookie: Image;
  private readonly heart: Image;
  private beat = 0;
  private busy = false; // his arm is throwing: no breath or blink in between

  /** `world` holds the `crowd`; `friends`, over it, holds `wichtel`. */
  constructor(
    scene: Phaser.Scene,
    world: Phaser.GameObjects.Container,
    friends: Phaser.GameObjects.Container,
    wichtel: Image,
    crowd: readonly Grump[],
  ) {
    this.scene = scene;
    this.world = world;
    this.friends = friends;
    this.wichtel = wichtel;
    this.fed = FED.map((k) => crowd[k]);
    this.cookie = scene.add.image(0, 0, "title-cookie").setVisible(false);
    this.heart = scene.add.image(0, 0, "title-heart").setVisible(false);
    world.add([this.cookie, this.heart]);
    scene.time.addEvent({ delay: BREATH, loop: true, callback: () => this.breathe() });
    scene.time.addEvent({ delay: THROW, loop: true, callback: () => this.wind() });
  }

  private pose(frame: number) {
    this.wichtel.setFrame(frame);
  }

  private breathe() {
    this.beat++;
    if (this.busy) return;
    if (this.beat % 9 > 0) return this.pose(BREATHS[this.beat % BREATHS.length]);
    this.pose(BLINK);
    this.scene.time.delayedCall(140, () => {
      if (!this.busy) this.pose(0);
    });
  }

  private wind() {
    this.busy = true;
    this.pose(BACK);
    if (this.fed.every(({ happy }) => happy)) for (const grump of this.fed) grump.feel(false);
    this.scene.time.delayedCall(DRAWN, () => {
      this.pose(FLUNG);
      this.fly(this.fed.find(({ happy }) => !happy)!);
    });
    this.scene.time.delayedCall(DRAWN + UP, () => {
      this.busy = false;
      this.pose(0);
    });
  }

  private fly(grump: Grump) {
    const { cookie, friends, world } = this;
    const { x, y } = nose(grump);
    const fromX = friends.x - world.x + HANDS.x;
    const fromY = friends.y - world.y + HANDS.y;
    const flight = { t: 0 };
    this.scene.tweens.add({
      targets: flight,
      t: 1,
      duration: FLIGHT,
      onUpdate: () => {
        const { t } = flight;
        cookie
          .setVisible(true)
          .setAngle(t * 720)
          .setPosition(fromX + (x - fromX) * t, fromY + (y - fromY) * t - Math.sin(t * Math.PI) * ARC);
      },
      onComplete: () => this.hit(grump),
    });
  }

  /** The cookie lands: the grump smiles, hops, and a heart goes up. */
  private hit(grump: Grump) {
    const { x, y } = nose(grump);
    this.cookie.setVisible(false);
    grump.feel(true);
    this.scene.tweens.add({
      targets: this.heart.setPosition(x, y - 28).setVisible(true),
      y: y - 66,
      alpha: { from: 1, to: 0 },
      duration: 1100,
      ease: "Sine.easeOut",
      onComplete: () => this.heart.setVisible(false),
    });
  }
}
