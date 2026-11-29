import Phaser from "phaser";

const SETTLE = 700; // ms the Wichtel lies in the snow before the screen dims and the text shows
const DEAF = 600; // ms after that the screen ignores input, so a tap or key meant for the night can't skip it
const DRIFT = 1500; // ms a z floats up before it fades out
const ZS = 3; // z's in the air at once

type Sleeper = { x: number; y: number; facing: number };

/** Over the paused night: the Wichtel is too sleepy, an elf carries him home; a new key or a tap starts afresh. */
export class SleepyScene extends Phaser.Scene {
  constructor() {
    super("sleepy");
  }

  create({ x, y, facing }: Sleeper) {
    const style = { fontFamily: '"Press Start 2P"', fontSize: "8px" };
    const dim = this.add.rectangle(0, 0, 1, 1, 0x0b1118, 0.85).setOrigin(0).setAlpha(0);
    // He sleeps above the dim, so the one thing worth seeing stays bright.
    this.add
      .image(x, y, "wichtel-idle")
      .setOrigin(0.5, 1)
      .setAngle(facing * -90)
      .setFlipX(facing < 0);
    for (let i = 0; i < ZS; i++) {
      const z = this.add.text(x, y - 12, "z", { ...style, color: "#eef4f8" }).setAlpha(0);
      this.tweens.add({
        targets: z,
        props: {
          y: y - 34,
          x: { value: x + 10, ease: "Sine.easeInOut" },
          alpha: { from: 1, to: 0, ease: "Quad.easeIn" },
        },
        duration: DRIFT,
        delay: (i * DRIFT) / ZS,
        repeat: -1,
      });
    }
    const lines = [
      this.add.text(0, -20, "Too sleepy...", { ...style, color: "#eef4f8" }).setOrigin(0.5, 0),
      this.add.text(0, -4, "An elf carries you home.", { ...style, color: "#a9bcd6" }).setOrigin(0.5, 0),
      this.add.text(0, 16, "A key or a tap: a new night", { ...style, color: "#6d84a8" }).setOrigin(0.5, 0),
    ];
    const text = this.add.container(0, 0, lines).setAlpha(0);
    const layout = () => {
      const { width, height } = this.scale;
      dim.setSize(width, height);
      text.setPosition(Math.round(width / 2), Math.round(height / 4)); // above the sleeping Wichtel and his crowd
    };
    layout();
    this.scale.on("resize", layout);
    this.events.once("shutdown", () => this.scale.off("resize", layout));
    this.tweens.add({ targets: [dim, text], alpha: 1, delay: SETTLE, duration: 400 });
    this.time.delayedCall(SETTLE + DEAF, () => {
      const again = () => {
        this.scene.stop();
        this.scene.start("night");
      };
      // A held key auto-repeats keydown: only a fresh press counts.
      this.input.keyboard?.on("keydown", (event: KeyboardEvent) => event.repeat || again());
      this.input.once("pointerdown", again);
    });
  }
}
