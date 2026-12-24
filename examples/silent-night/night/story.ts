import { t } from "../lang";
import { outdoors, waver } from "../home/road";
import { Snowfall } from "../home/snowfall";
import Phaser from "phaser";
import { bake } from "./art";
import { STYLE } from "./sleepy";
import { RADIUS } from "./stick";
import { UPRIGHT } from "../view";
import { shakes } from "./juice";
import { Life } from "./life";

export const ELVES = ["aino", "eetu", "lumi", "pipari", "tahti"];
const DEAF = 300; // ms a story ignores input, so a tap that opened it can't skip its first beat unseen
const BEAT = 3200; // ms each beat plays before the next starts on its own
export const WALK = [0, 1, 2, 3].map((k) => `wichtel-side-${k}`);
const STRIDE = 140; // ms per walk or waddle frame
export const IDLE = 400; // ms per idle frame: a laugh, a bob

const SCALE = 2; // the figures', or they are lost in the landscape
const RISE = 28; // px the stage sits above the view's middle, so its captions fit under it
const HORIZON = 0; // px below the view's middle: everyone stands on the snow in front of it
const FADE = 70; // px up at which an actor casts no shadow
const INK = "#0b1118"; // round the lines, so they read over the painted land

type Actor = Phaser.GameObjects.Image;

/** A story told in short animated beats with one caption line each, as the intro and the ending are: a key or a tap skips to the next; after the last, `end`. */
export abstract class Story extends Phaser.Scene {
  caption!: Phaser.GameObjects.Text; // read by tests
  life!: Life;
  private beat = 0;
  private gone = false;
  private aurora!: Phaser.GameObjects.TileSprite;
  private snow!: Snowfall;
  private shadows!: [Actor, Actor][];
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
  /** Tells `life` which actors it moves. */
  protected abstract enliven(): void;
  /** Sets beat `beat`'s first state outright, so a skip lands the same as a watched beat, and starts its animation. */
  protected abstract show(beat: number): void;
  /** After the last beat: the scene that comes next. */
  protected abstract end(): void;

  create() {
    bake(this, RADIUS); // a story can open the game, before any night baked the art
    this.beat = 0;
    this.gone = false;
    const land = this.add.container(0, 0);
    this.aurora = outdoors(this, land, HORIZON);
    const stage = this.add.container(0, 0).setScale(SCALE);
    this.shadows = [];
    const title = this.add.text(0, 0, t("Silent Night"), { ...STYLE, color: "#fde68a" }).setOrigin(0.5, 0);
    this.caption = this.add
      .text(0, 0, "", { ...STYLE, color: "#eef4f8", align: "center", lineSpacing: 4 })
      .setOrigin(0.5, 0);
    this.hint = this.add.text(0, 0, t(this.last), { ...STYLE, color: "#a9bcd6" }).setOrigin(0.5, 0);
    for (const line of [title, this.caption, this.hint]) line.setStroke(INK, 3);
    this.cast(stage);
    this.life = new Life(this, stage);
    this.enliven();
    this.snow = new Snowfall(this);
    for (const line of [title, this.caption, this.hint]) line.setDepth(1); // over the snow, or a flake changes a letter
    const layout = () => {
      const cx = Math.round(this.scale.width / 2);
      const cy = Math.round(this.scale.height / 2);
      land.setPosition(cx, cy);
      stage.setPosition(cx, cy - RISE);
      title.setPosition(cx, cy - 122);
      const upright = this.scale.height > this.scale.width * UPRIGHT; // room below the stage for twice the size
      this.caption.setPosition(cx, cy + 74).setScale(upright ? 2 : 1);
      this.caption.setWordWrapWidth(Math.floor((this.scale.width - 16) / (upright ? 2 : 1)), true);
      this.hint.setPosition(cx, upright ? this.scale.height - 28 : cy + 108);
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

  override update() {
    waver(this.aurora, this.time.now);
    this.snow.draw(this.time.now);
    this.life.draw(this.time.now);
    for (const [actor, shadow] of this.shadows) {
      const up = shadow.y - actor.y;
      shadow
        .setX(actor.x)
        .setAlpha(actor.alpha * Phaser.Math.Clamp(1 - up / FADE, 0, 1))
        .setVisible(actor.visible && actor.parentContainer === shadow.parentContainer);
    }
  }

  /** An actor of `stage` casts a soft shadow on the snow at `foot`, under every actor. */
  protected shade(stage: Phaser.GameObjects.Container, actor: Actor, foot: number) {
    const shadow = this.add.image(0, foot, actor.width > 24 ? "shadow-big" : "shadow");
    shadow.setScale(Math.max(1, (actor.width * 0.9) / shadow.width), 1);
    stage.addAt(shadow, 0);
    this.shadows.push([actor, shadow]);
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
    this.life.clear();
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

  /** An actor of `stage`, standing on its feet. */
  protected actor(stage: Phaser.GameObjects.Container, key: string) {
    const actor = this.add.image(0, 0, key).setOrigin(0.5, 1);
    stage.add(actor);
    return actor;
  }

  /** Swaps two frames while the beat lasts: a laugh, an idle bob. */
  idle(actor: Actor, a: string, b: string) {
    this.time.addEvent({
      delay: IDLE,
      loop: true,
      callback: () => actor.setTexture(actor.texture.key === a ? b : a),
    });
  }

  /** An actor standing still rises and sinks a pixel, for as long as the beat lasts unless `repeat` says. */
  bob(actor: Actor, repeat = -1) {
    this.tweens.add({ targets: actor, y: actor.y - 1, duration: IDLE, yoyo: true, repeat });
  }

  /** Steps through frames while a tween moves the actor: a walk or a waddle. */
  stepping(actor: Actor, ...frames: string[]) {
    return () => actor.setTexture(frames[Math.floor(this.time.now / STRIDE) % frames.length]);
  }

  /** Runs `act` `ms` into the beat. */
  after(ms: number, act: () => void) {
    this.time.delayedCall(ms, act);
  }

  /** Shows `frames` one after the other, `ms` each, and stays on the last. */
  protected flick(actor: Actor, ms: number, ...frames: string[]) {
    frames.forEach((frame, k) => this.after(k * ms, () => actor.setTexture(frame)));
  }

  /** The ground shakes under heavy feet, `times` steps 280 ms apart. */
  protected stomp(times: number) {
    if (!shakes()) return;
    for (let k = 0; k < times; k++)
      this.after(k * 280, () => this.cameras.main.shake(110, new Phaser.Math.Vector2(0, 0.006)));
  }
}
