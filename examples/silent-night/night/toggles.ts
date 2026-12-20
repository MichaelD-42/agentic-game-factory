import Phaser from "phaser";
import { shakes, toggleShake } from "./juice";
import { sound, toggleMute } from "./sound";

const EDGE = 6; // px from the view's top right corner
const SIZE = 16; // px: the icon
export const THUMB = 44; // CSS px: the tap target a thumb needs

/** Makes `text` a tap target `tall` art px high around its middle, a thumb's by default; again after its words change. */
export function reachOut(
  text: Phaser.GameObjects.Text,
  tall = Math.max(text.height, THUMB / text.scene.scale.zoom),
) {
  const area = new Phaser.Geom.Rectangle(0, (text.height - tall) / 2, text.width, tall);
  if (text.input) text.input.hitArea = area;
  else
    text.setInteractive({
      hitArea: area,
      hitAreaCallback: (a: Phaser.Geom.Rectangle, x: number, y: number) => a.contains(x, y),
      useHandCursor: true,
    });
  return text;
}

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
// The camera's shake: a box between two motion lines; off, a still box with the speaker's cross.
const SHAKE = [
  "................",
  "................",
  "................",
  "..kyk.kkkk.kyk..",
  ".kyk.kwwwwk.kyk.",
  "kyk..kwwwwk..kyk",
  "kyk..kwwwwk..kyk",
  "kyk..kwwwwk..kyk",
  "kyk..kwwwwk..kyk",
  ".kyk.kSSSSk.kyk.",
  "..kyk.kkkk.kyk..",
  "................",
  "................",
  "................",
  "................",
  "................",
];
const PAUSE = Array.from({ length: 16 }, (_, y) =>
  y < 3 || y > 12 ? "................" : y === 3 || y === 12 ? "...kkkk..kkkk..." : "...kwwk..kwwk...",
);
const STILL = OFF.map((row, y) =>
  y < 4 || y > 10 ? "................" : (y % 6 === 4 ? "kkkkkk." : "kwwwwk.") + row.slice(7),
);
export const toggles = (): [string, string[]][] => [
  ["speaker", ON],
  ["speaker-off", OFF],
  ["shake", SHAKE],
  ["shake-off", STILL],
  ["pause", PAUSE],
];

export type Setting = { look: () => string; flip: (scene: Phaser.Scene) => void };
export const SPEAKER: Setting = {
  look: () => (sound.muted ? "speaker-off" : "speaker"),
  flip: toggleMute,
};
export const SHAKER: Setting = { look: () => (shakes() ? "shake" : "shake-off"), flip: toggleShake };

/** An icon top right, the `nth` from the corner: a tap flips its setting, as its key does anywhere. */
export class Toggle {
  readonly icon: Phaser.GameObjects.Image;
  private readonly plate: Phaser.GameObjects.Rectangle;
  private readonly setting: Setting;
  private readonly right: number; // px from the view's right edge to the icon's

  constructor(scene: Phaser.Scene, setting: Setting, nth = 0) {
    this.setting = setting;
    const reach = Math.max(SIZE + EDGE, THUMB / scene.scale.zoom); // from the view's corner, in art px
    this.right = EDGE + nth * Math.max(SIZE + 10, reach); // so no tap target covers the next
    // The HUD's plate, so the icon reads over snowy firs.
    this.plate = scene.add
      .rectangle(0, 2, SIZE + 8, SIZE + 8, 0x0b1118, 0.8)
      .setOrigin(0)
      .setStrokeStyle(1, 0x6d84a8)
      .setScrollFactor(0)
      .setDepth(1e5 - 1);
    this.icon = scene.add
      .image(0, EDGE, setting.look())
      .setOrigin(1, 0)
      .setScrollFactor(0)
      .setDepth(1e5)
      .setInteractive(
        new Phaser.Geom.Rectangle(SIZE + EDGE - reach, -EDGE, reach, reach),
        (area: Phaser.Geom.Rectangle, x: number, y: number) => area.contains(x, y),
      )
      .on("pointerdown", () => setting.flip(scene));
    // Under the cards and end screens the paused night takes no taps, so it shows no icon.
    const show = (on: boolean) => void (this.icon.setVisible(on), this.plate.setVisible(on));
    const hide = () => show(false);
    const back = () => show(true);
    scene.events.on("pause", hide).on("resume", back);
    scene.events.once("shutdown", () => scene.events.off("pause", hide).off("resume", back));
  }

  draw() {
    const x = this.icon.scene.scale.width - this.right;
    this.plate.x = x - SIZE - 4;
    this.icon.setX(x).setTexture(this.setting.look());
  }
}
