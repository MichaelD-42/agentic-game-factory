import Phaser from "phaser";
import { STYLE } from "./sleepy";

const SIP = [4, 9]; // s of standing still he drinks cocoa, from and to
const FLAKE = [10, 13]; // a snowflake drifts down onto his tongue
const BUILD = 14; // he starts a tiny snowman, a ball every second
const DOZE = 19; // and nods off until he moves
const FACE = 15; // px above his feet: his mouth
const BESIDE = 20; // px ahead of him the snowman stands

/** What the Wichtel does while he stands still, looks only: cocoa, a snowflake, a tiny snowman that stays, then a nap that leaves a snow angel. */
export class Idler {
  readonly mug: Phaser.GameObjects.Image; // read by tests
  readonly snowman: Phaser.GameObjects.Image; // read by tests
  readonly nap: Phaser.GameObjects.Text; // read by tests
  readonly angel: Phaser.GameObjects.Image; // left in the snow where he napped, read by tests
  private readonly flake: Phaser.GameObjects.Image;
  napped = false; // read by tests

  constructor(scene: Phaser.Scene) {
    this.mug = scene.add.image(0, 0, "mug").setVisible(false);
    this.angel = scene.add
      .image(0, 0, "angel-0")
      .setOrigin(0.5, 1)
      .setDepth(-1e5 + 0.5)
      .setVisible(false);
    this.flake = scene.add.image(0, 0, "flake").setVisible(false);
    this.snowman = scene.add.image(0, 0, "tiny-snowman-0").setOrigin(0.5, 1).setVisible(false);
    this.nap = scene.add.text(0, 0, "z", { ...STYLE, color: "#eef4f8" }).setVisible(false);
  }

  hide() {
    this.mug.setVisible(false);
    this.flake.setVisible(false);
    this.nap.setVisible(false);
  }

  /** `idle`: s he has stood still; (x, y): his feet; `top`: the view's top edge. */
  draw(idle: number, x: number, y: number, facing: number, top: number) {
    const depth = y - top + 0.5;
    const sips = idle > SIP[0] && idle < SIP[1];
    const raised = Math.floor(idle) % 2 === 1; // a sip every other second
    this.mug
      .setVisible(sips)
      .setPosition(x + facing * 10, y - (raised ? 14 : 7))
      .setFlipX(facing < 0)
      .setDepth(depth);
    const fall = (idle - FLAKE[0]) / (FLAKE[1] - FLAKE[0]);
    this.flake
      .setVisible(fall > 0 && fall < 1)
      .setPosition(
        x + facing * 4 + Math.round(Math.sin(idle * 4) * 3 * (1 - fall)),
        y - FACE - 30 * (1 - fall),
      )
      .setDepth(depth);
    this.build(Math.floor(idle - BUILD), x + facing * BESIDE, y);
    this.snowman.setDepth(this.snowman.y - top);
    if (this.napped && idle === 0) this.angel.setVisible(true).setPosition(x, y + 3);
    this.napped = idle > DOZE;
    const z = (idle / 1.5) % 1;
    this.nap
      .setVisible(idle > DOZE)
      .setPosition(x + 6 + Math.round(z * 5), y - 40 - Math.round(z * 12))
      .setAlpha(1 - z)
      .setDepth(depth);
  }

  /** Ball by ball; done, it stays where it stands until he builds the next. */
  private build(balls: number, x: number, y: number) {
    if (balls < 0 || balls > 2) return;
    this.snowman.setVisible(true).setTexture(`tiny-snowman-${balls}`);
    if (balls === 0) this.snowman.setPosition(x, y);
  }
}

/** Whether he has nodded off: his head hangs, it no longer bobs. */
export const naps = (idle: number) => idle > DOZE;
