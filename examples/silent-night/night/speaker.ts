import Phaser from "phaser";
import { sound, toggleMute } from "./sound";

const EDGE = 6; // px from the view's top right corner
const SIZE = 16; // px: the icon
const THUMB = 44; // CSS px: the tap target a thumb needs

const ON = [
  "................",
  "......kk........",
  ".....kwk....k...",
  "....kwwk...kyk..",
  "kkkkwwwk.k..kyk.",
  "kwwwwwwkkyk.kyk.",
  "kwwwwwwk.kykkyk.",
  "kwwwwwwk.kykkyk.",
  "kwwwwwwk.kykkyk.",
  "kSSSwwwkkyk.kyk.",
  "kkkkSwwk.k..kyk.",
  "....kSwk...kyk..",
  ".....kSk....k...",
  "......kk........",
  "................",
  "................",
];
const OFF = [
  "................",
  "......kk........",
  ".....kwk........",
  "....kwwk........",
  "kkkkwwwkkk...kk.",
  "kwwwwwwkrrk.krrk",
  "kwwwwwwkkrrkrrk.",
  "kwwwwwwk.krrrk..",
  "kwwwwwwkkrrkrrk.",
  "kSSSwwwkrrk.krrk",
  "kkkkSwwkkk...kk.",
  "....kSwk........",
  ".....kSk........",
  "......kk........",
  "................",
  "................",
];
export const speakers = (): [string, string[]][] => [
  ["speaker", ON],
  ["speaker-off", OFF],
];

/** The speaker top right: a tap mutes or unmutes, as M does anywhere. */
export class Speaker {
  readonly icon: Phaser.GameObjects.Image;
  private readonly plate: Phaser.GameObjects.Rectangle;

  constructor(scene: Phaser.Scene) {
    const reach = Math.max(SIZE + EDGE, THUMB / scene.scale.zoom); // from the view's corner, in art px
    // The HUD's plate, so the icon reads over snowy firs.
    this.plate = scene.add
      .rectangle(0, 2, SIZE + 8, SIZE + 8, 0x0b1118, 0.8)
      .setOrigin(0)
      .setStrokeStyle(1, 0x6d84a8)
      .setScrollFactor(0)
      .setDepth(1e5 - 1);
    this.icon = scene.add
      .image(0, EDGE, "speaker")
      .setOrigin(1, 0)
      .setScrollFactor(0)
      .setDepth(1e5)
      .setInteractive(
        new Phaser.Geom.Rectangle(SIZE + EDGE - reach, -EDGE, reach, reach),
        (area: Phaser.Geom.Rectangle, x: number, y: number) => area.contains(x, y),
      )
      .on("pointerdown", toggleMute);
    // Under the cards and end screens the paused night takes no taps, so it shows no speaker.
    const show = (on: boolean) => void (this.icon.setVisible(on), this.plate.setVisible(on));
    const hide = () => show(false);
    const back = () => show(true);
    scene.events.on("pause", hide).on("resume", back);
    scene.events.once("shutdown", () => scene.events.off("pause", hide).off("resume", back));
  }

  draw() {
    this.plate.x = this.icon.scene.scale.width - SIZE - 10;
    this.icon.setX(this.icon.scene.scale.width - EDGE).setTexture(sound.muted ? "speaker-off" : "speaker");
  }
}
