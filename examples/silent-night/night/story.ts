import { t } from "../lang";
import { ground } from "./grounds";
import Phaser from "phaser";
import { bake } from "./art";
import { STYLE } from "./sleepy";
import { RADIUS } from "./stick";
import { MAX_VIEW } from "../view";

const DEAF = 300; // ms a story ignores input, so a tap that opened it can't skip its first beat unseen
const BEAT = 3200; // ms each beat plays before the next starts on its own
const STRIDE = 140; // ms per walk or waddle frame
export const IDLE = 400; // ms per idle frame: a laugh, a bob

type Actor = Phaser.GameObjects.Image;

/** A story told in short animated beats with one caption line each, as the intro and the ending are: a key or a tap skips to the next; after the last, `end`. */
export abstract class Story extends Phaser.Scene {
  caption!: Phaser.GameObjects.Text; // read by tests
  private beat = 0;
  private gone = false;
  private hint!: Phaser.GameObjects.Text;
  private readonly captions: string[];
  private readonly last: string; // the hint under the last beat

  constructor(key: string, captions: string[], last: string) {
    super(key);
    this.captions = captions;
    this.last = last;
  }

  /** Makes every actor on the stage once, drawn in the order made; each beat places the ones it shows. */
  protected abstract cast(stage: Phaser.GameObjects.Container): void;
  /** Sets beat `beat`'s first state outright, so a skip lands the same as a watched beat, and starts its animation. */
  protected abstract show(beat: number): void;
  /** After the last beat: the scene that comes next. */
  protected abstract end(): void;

  create() {
    bake(this, RADIUS); // a story can open the game, before any night baked the art
    this.beat = 0;
    this.gone = false;
    this.add.tileSprite(0, 0, MAX_VIEW, MAX_VIEW, ground(this)).setOrigin(0);
    const title = this.add.text(0, 0, t("Silent Night"), { ...STYLE, color: "#fde68a" }).setOrigin(0.5, 0);
    this.caption = this.add.text(0, 0, "", { ...STYLE, color: "#eef4f8" }).setOrigin(0.5, 0);
    this.hint = this.add.text(0, 0, t(this.last), { ...STYLE, color: "#6d84a8" }).setOrigin(0.5, 0);
    const stage = this.add.container(0, 0);
    this.cast(stage);
    const layout = () => {
      const cx = Math.round(this.scale.width / 2);
      const cy = Math.round(this.scale.height / 2);
      stage.setPosition(cx, cy);
      title.setPosition(cx, cy - 104);
      this.caption.setPosition(cx, cy + 64);
      this.hint.setPosition(cx, cy + 84);
    };
    layout();
    this.scale.on("resize", layout);
    this.events.once("shutdown", () => this.scale.off("resize", layout));
    this.play();
    this.time.delayedCall(DEAF, () => {
      const seen = new WeakSet<KeyboardEvent>(); // Phaser 4.2.1 can run a frame's key events twice
      this.input.keyboard?.on("keydown", (event: KeyboardEvent) => {
        if (seen.has(event) || event.repeat) return;
        seen.add(event);
        this.next();
      });
      this.input.on("pointerdown", () => this.next());
    });
  }

  private next() {
    if (this.beat < this.captions.length - 1) {
      this.beat++;
      this.play();
    } else if (!this.gone) {
      this.gone = true;
      this.end();
    }
  }

  private play() {
    this.tweens.killAll();
    this.time.removeAllEvents();
    this.caption.setText(t(this.captions[this.beat]));
    this.hint.setAlpha(0);
    this.show(this.beat);
    if (this.beat < this.captions.length - 1) this.time.delayedCall(BEAT, () => this.next());
    else
      this.tweens.add({
        targets: this.hint,
        alpha: { from: 0, to: 1 },
        duration: 500,
        yoyo: true,
        repeat: -1,
      });
  }

  /** An actor standing still rises and sinks a pixel, for as long as the beat lasts unless `repeat` says. */
  protected bob(actor: Actor, repeat = -1) {
    this.tweens.add({ targets: actor, y: actor.y - 1, duration: IDLE, yoyo: true, repeat });
  }

  /** Steps between frames while a tween moves the actor: a walk or a waddle. */
  protected stepping(actor: Actor, still: string, step: string) {
    return () => actor.setTexture(Math.floor(this.time.now / STRIDE) % 2 ? step : still);
  }
}
