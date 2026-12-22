import Phaser from "phaser";

// Who stands on the title besides the Wichtel and the King: the grumps before the King, and the freed elves. paint/cast.ts paints them.

/** The crowd from the back row to the front: where each stands in the title's scene, in the order of its picture's columns. */
const CROWD: [x: number, y: number][] = [
  [364, 222],
  [398, 220],
  [432, 222],
  [466, 220],
  [500, 223],
  [534, 222],
  [567, 223],
  [377, 242],
  [417, 241],
  [457, 243],
  [498, 243],
  [541, 243],
  [386, 267],
  [438, 268],
  [488, 270],
  [544, 270],
];
export const FEET = 98 / 104; // of a grump's frame, from its top
const FLOOR = 100 / 110; // of an elf's
const NOSE = [15, 21, 26]; // px over its feet, by its row
const BLINK = 700; // ms between two blinks somewhere in the crowd
const row = (k: number) => (k < 7 ? 0 : k < 12 ? 1 : 2);

/** One of them, scowling until a cookie hits it. */
export class Grump extends Phaser.GameObjects.Image {
  happy = false;
  readonly k: number;
  private readonly foot: number;

  constructor(scene: Phaser.Scene, k: number) {
    const [x, y] = CROWD[k];
    super(scene, x, y, "title-crowd", k);
    [this.k, this.foot] = [k, y];
    this.setOrigin(0.5, FEET);
    this.sway(2, 400 + ((k * 37) % 9) * 22);
  }

  private sway(by: number, duration: number) {
    this.scene.tweens.killTweensOf(this);
    this.scene.tweens.add({
      targets: this.setY(this.foot),
      y: this.foot - by,
      duration,
      ease: by > 2 ? "Quad.easeOut" : "Sine.easeInOut",
      yoyo: true,
      repeat: -1,
    });
  }

  /** Column k of its picture: a scowl, a blink, and joy in two frames. */
  show(mood: 0 | 1 | 2 | 3) {
    this.setFrame(mood * CROWD.length + this.k);
  }

  /** Pink, hopping and waving, or grumpy again. */
  feel(happy: boolean) {
    this.happy = happy;
    this.show(happy ? 2 : 0);
    this.sway(happy ? 7 : 2, happy ? 210 : 480);
  }
}

export const nose = ({ x, k }: Grump) => ({ x, y: CROWD[k][1] - NOSE[row(k)] });

/** The whole crowd; now and then one blinks, and the happy ones wave. */
export function stand(scene: Phaser.Scene) {
  const crowd = CROWD.map((_, k) => scene.add.existing(new Grump(scene, k)));
  let beat = 0;
  scene.time.addEvent({
    delay: BLINK / 3,
    loop: true,
    callback: () => {
      beat++;
      for (const grump of crowd) if (grump.happy) grump.show(beat % 2 ? 3 : 2);
      const one = crowd[(beat * 5) % crowd.length];
      if (beat % 3 || one.happy) return;
      one.show(1);
      scene.time.delayedCall(150, () => one.show(one.happy ? 2 : 0));
    },
  });
  return crowd;
}

/** The five elves, the two at the back first: where each stands, her row in the picture, and the frames of her act at her own pace. */
const ELVES: { x: number; y: number; row: number; frames: number[]; rate: number }[] = [
  { x: 44, y: 227, row: 1, frames: [0, 1, 2, 3, 2, 1, 2, 3, 2, 0, 0, 4, 0, 0], rate: 5 }, // Eetu rings
  { x: 80, y: 228, row: 3, frames: [0, 1, 2, 3, 0, 1, 0, 3, 0, 1, 4, 3], rate: 6 }, // Pipari stirs
  { x: 32, y: 262, row: 0, frames: [0, 1, 2, 3, 0, 1, 2, 3, 0, 0, 4, 0, 0, 0], rate: 7 }, // Aino hops
  { x: 65, y: 265, row: 2, frames: [0, 0, 4, 0, 1, 1, 2, 3, 3, 0, 0, 0], rate: 3 }, // Lumi throws snow
  { x: 97, y: 263, row: 4, frames: [0, 3, 1, 2, 3, 1, 2, 3, 1, 2, 0, 0, 4, 0], rate: 6 }, // Tähti hammers
];
const ACROSS = 5; // frames in a row of their picture

export const helpers = (scene: Phaser.Scene) =>
  ELVES.map(({ x, y, row, frames, rate }) => {
    const key = `title-elf-${row}`;
    if (!scene.anims.exists(key))
      scene.anims.create({
        key,
        frames: frames.map((frame) => ({ key: "title-elves", frame: row * ACROSS + frame })),
        frameRate: rate,
        repeat: -1,
      });
    return scene.add.sprite(x, y, "title-elves").setOrigin(0.5, FLOOR).play(key);
  });
