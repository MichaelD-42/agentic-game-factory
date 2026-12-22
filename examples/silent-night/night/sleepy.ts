import { t } from "../lang";
import Phaser from "phaser";
import type { Night } from "./night";
import { UPRIGHT } from "../view";

const SETTLE = 700; // ms the Wichtel lies in the snow before the screen dims and the text shows
export const DEAF = 600; // ms an end screen ignores input, so a tap or key meant for the night can't skip it
const DRIFT = 1500; // ms a z floats up before it fades out
const ZS = 3; // z's in the air at once
export const FADE = 300; // ms an end screen darkens before the hut, and the hut clears
export const DARK = [11, 17, 24] as const; // the dim's 0x0b1118, as a fade's red, green and blue

export const STYLE = { fontFamily: '"Press Start 2P"', fontSize: "8px" };

type Sleeper = { x: number; y: number; facing: number; general: number; boss: string; tonight: number };

/** What the sleepy screen tells of a lost night `n`: he lies at (x, y) on the screen, and how much of the boss's grump bar was left. */
export function sleeper(
  { wichtel, general: g, horde }: Night,
  [x, y]: readonly [number, number],
  tonight: number,
): Sleeper {
  const general = g.slot < 0 ? 0 : Math.ceil((100 * horde.grump[g.slot]) / horde.full[g.slot]);
  return { x, y, facing: wichtel.facing, general, boss: g.called, tonight };
}

/** A screen's dim and its three or four lines, [text, colour]; with `home`, after `deaf` ms a fresh key or a tap fades the screen out, stops the night under it and starts the hut with `home` as its data. */
export function endCard(
  scene: Phaser.Scene,
  alpha: number,
  lines: [string, string][],
  deaf: number,
  home?: object, // an object even when empty: without data Phaser hands the hut the data of its last start
) {
  const rows = lines.length > 3 ? [-20, -4, 8, 24] : [-20, -4, 16];
  const dim = scene.add.rectangle(0, 0, 1, 1, 0x0b1118, alpha).setOrigin(0);
  const text = scene.add.container(
    0,
    0,
    lines.map(([line, color], k) =>
      scene.add.text(0, rows[k], t(line), { ...STYLE, color }).setOrigin(0.5, 0),
    ),
  );
  const layout = () => {
    const { width, height } = scene.scale;
    dim.setSize(width, height);
    text.setPosition(Math.round(width / 2), Math.round(height / 4)); // above the Wichtel and his crowd
  };
  layout();
  scene.scale.on("resize", layout);
  scene.events.once("shutdown", () => scene.scale.off("resize", layout));
  if (!home) return { dim, text };
  scene.time.delayedCall(deaf, () => {
    let gone = false; // Phaser 4.2.1 can run a frame's key events twice, and a key and a tap can share a frame
    const again = () => {
      if (gone) return;
      gone = true;
      scene.cameras.main.fadeOut(FADE, ...DARK);
      scene.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => {
        scene.scene.stop("night");
        scene.scene.start("home", home);
      });
    };
    // A held key auto-repeats keydown: only a fresh press counts.
    scene.input.keyboard?.on("keydown", (event: KeyboardEvent) => event.repeat || again());
    scene.input.once("pointerdown", again);
  });
  return { dim, text };
}

/** On an upright phone, where there is room, an end card's lines at twice the size, one under the other. Returns how wide the
 * widest line is. */
export function roomy({ scale: { width, height } }: Phaser.Scene, text: Phaser.GameObjects.Container) {
  const lines = text.list as Phaser.GameObjects.Text[];
  if (height > width * UPRIGHT) {
    let y = lines[0].y;
    for (const line of lines) {
      line
        .setFontSize(16)
        .setAlign("center")
        .setLineSpacing(4)
        .setWordWrapWidth(width - 24)
        .setY(y);
      y += line.height + 12;
    }
  }
  return Math.max(...lines.map((line) => line.width));
}

/** Over the paused night: the Wichtel is too sleepy, an elf carries him home; a new key or a tap opens the hut. */
export class SleepyScene extends Phaser.Scene {
  constructor() {
    super("sleepy");
  }

  /** `general`: how grumpy the night's boss, called `boss`, still was, in percent; 0 before he woke. `tonight`: the crumbs the night kept, for the hut. */
  create({ x, y, facing, general, boss, tonight }: Sleeper) {
    const { dim, text } = endCard(
      this,
      0.85,
      [
        ["Too sleepy...", "#eef4f8"],
        ["An elf carries you home.", "#a9bcd6"],
        ...(general > 0
          ? [[t("The {0} was still {1}% grumpy.", boss, general), "#a9bcd6"] as [string, string]]
          : []),
        ["A key or a tap: home", "#6d84a8"],
      ],
      SETTLE + DEAF,
      { tonight },
    );
    roomy(this, text);
    dim.setAlpha(0);
    text.setAlpha(0);
    // He sleeps above the dim, so the one thing worth seeing stays bright.
    this.add
      .image(x, y, "wichtel-idle")
      .setOrigin(0.5, 1)
      .setAngle(facing * -90)
      .setFlipX(facing < 0);
    for (let i = 0; i < ZS; i++) {
      const z = this.add.text(x, y - 12, "z", { ...STYLE, color: "#eef4f8" }).setAlpha(0);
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
    this.tweens.add({ targets: [dim, text], alpha: 1, delay: SETTLE, duration: 400 });
  }
}
