import Phaser from "phaser";
import { bake } from "./art";
import { STYLE } from "./sleepy";
import { RADIUS } from "./stick";
import { MAX_VIEW } from "../view";
import { music } from "./music";

const DEAF = 300; // ms the story ignores input, so a tap that opened the page can't skip it unseen
const BEAT = 3200; // ms each beat plays before the next starts on its own
const STRIDE = 140; // ms per walk or waddle frame
const GROUND = 34; // px below the stage's centre: where everyone stands
const KING_X = 90;
const GLOBE_X = 50; // the globe floats over the King's raised arm
const GLOBE_Y = -6; // its base
const JOY_Y = -40; // the trapped star, in the middle of the glass
// The King's grumps: [x, y, look], each waddling in behind him.
const GRUMPS: [number, number, string][] = [
  [30, GROUND + 6, "1-2"],
  [140, GROUND + 10, "3-2"],
  [150, GROUND - 14, "5-1"],
];
const BEATS = ["home", "arrive", "trap", "elves", "calm"] as const; // each beat's method, in order
const CAPTIONS = [
  "Christmas Eve in Lapland. The Wichtel is home.",
  "Then the Humbug King came, with his grumps.",
  "He trapped Santa's joy in a snow globe...",
  "...and Santa's elves with it.",
  "Calm his grumps. Free the elves.",
];

type Actor = Phaser.GameObjects.Image;

/** Before a new player's first night: the story in five short animated beats. A key or a tap skips to the next; after the last it walks out into the night. */
export class IntroScene extends Phaser.Scene {
  private beat = 0;
  private gone = false;
  private stage!: Phaser.GameObjects.Container;
  private caption!: Phaser.GameObjects.Text;
  private hint!: Phaser.GameObjects.Text;
  private wichtel!: Actor;
  private king!: Actor;
  private crown!: Actor;
  private globe!: Actor;
  private joy!: Actor;
  private aino!: Actor;
  private grumps!: Actor[];
  private cookies!: Actor[];

  constructor() {
    super("intro");
  }

  create() {
    bake(this, RADIUS); // the game opens here, before any night baked the art
    this.beat = 0;
    this.gone = false;
    this.add.tileSprite(0, 0, MAX_VIEW, MAX_VIEW, "snow").setOrigin(0);
    const title = this.add.text(0, 0, "Silent Night", { ...STYLE, color: "#fde68a" }).setOrigin(0.5, 0);
    this.caption = this.add.text(0, 0, "", { ...STYLE, color: "#eef4f8" }).setOrigin(0.5, 0);
    this.hint = this.add
      .text(0, 0, "A key or a tap: into the night", { ...STYLE, color: "#6d84a8" })
      .setOrigin(0.5, 0);
    this.cast();
    const layout = () => {
      const cx = Math.round(this.scale.width / 2);
      const cy = Math.round(this.scale.height / 2);
      this.stage.setPosition(cx, cy);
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

  /** Every actor, made once on the stage, drawn in the order made; each beat places the ones it shows. */
  private cast() {
    this.stage = this.add.container(0, 0);
    const at = (key: string) => {
      const actor = this.add.image(0, 0, key).setOrigin(0.5, 1);
      this.stage.add(actor);
      return actor;
    };
    at("fir-snowy").setPosition(-118, GROUND - 6);
    at("fir-mid-dusted").setPosition(-30, GROUND - 10);
    at("hut-lit").setPosition(-74, GROUND);
    this.joy = at("star").setOrigin(0.5);
    this.aino = at("aino");
    this.globe = at("globe");
    this.grumps = GRUMPS.map(([, , look]) => at(`humbug-${look}-0`));
    this.king = at("humbug-0-0-0").setScale(3);
    this.crown = at("crown").setScale(3);
    this.wichtel = at("wichtel-idle");
    this.cookies = GRUMPS.map(() => at("cookie").setOrigin(0.5));
  }

  /** On to the next beat, its first state set outright, so a skip lands the same as a watched beat; after the last, the night. */
  private next() {
    if (this.beat < CAPTIONS.length - 1) {
      this.beat++;
      this.play();
    } else if (!this.gone) {
      this.gone = true;
      this.scene.start("night", {}); // not the data of the night's last start, or it shows the perks again
    }
  }

  private play() {
    this.tweens.killAll();
    this.time.removeAllEvents();
    for (const actor of [
      this.joy,
      this.aino,
      this.globe,
      this.king,
      this.crown,
      ...this.grumps,
      ...this.cookies,
    ])
      actor
        .setVisible(false)
        .setAlpha(1)
        .setScale(actor === this.king || actor === this.crown ? 3 : 1);
    this.caption.setText(CAPTIONS[this.beat]);
    this.hint.setAlpha(0);
    const beat = BEATS[this.beat];
    music(beat === "home" || beat === "calm" ? "calm" : "boss"); // the King marches in
    this[beat]();
    if (this.beat < CAPTIONS.length - 1) this.time.delayedCall(BEAT, () => this.next());
    else
      this.tweens.add({
        targets: this.hint,
        alpha: { from: 0, to: 1 },
        duration: 500,
        yoyo: true,
        repeat: -1,
      });
  }

  /** Steps between frames while a tween moves the actor: a walk or a waddle. */
  private stepping(actor: Actor, still: string, step: string) {
    return () => actor.setTexture(Math.floor(this.time.now / STRIDE) % 2 ? step : still);
  }

  /** Beat 1: the Wichtel walks home to his lit hut. */
  private home() {
    this.wichtel.setPosition(-250, GROUND).setFlipX(false).setTexture("wichtel-idle");
    this.tweens.add({
      targets: this.wichtel,
      x: -46,
      duration: 2200,
      onUpdate: this.stepping(this.wichtel, "wichtel-idle", "wichtel-stride"),
      onComplete: () => this.wichtel.setTexture("wichtel-idle"),
    });
  }

  /** Beat 2: the King marches in from the right, his grumps waddling behind; the Wichtel jumps. */
  private arrive() {
    this.wichtel.setPosition(-46, GROUND).setTexture("wichtel-idle");
    this.placeKing(KING_X + 220);
    this.tweens.add({ targets: [this.king, this.crown], x: KING_X, duration: 1600, ease: "Quad.easeOut" });
    this.grumps.forEach((grump, k) => {
      const [x, y, look] = GRUMPS[k];
      grump
        .setVisible(true)
        .setPosition(x + 220, y)
        .setFlipX(true);
      this.tweens.add({
        targets: grump,
        x,
        delay: 300 + k * 200,
        duration: 1500,
        onUpdate: this.stepping(grump, `humbug-${look}-0`, `humbug-${look}-1`),
      });
    });
    this.tweens.add({
      targets: this.wichtel,
      y: GROUND - 8,
      delay: 1500,
      duration: 140,
      yoyo: true,
      ease: "Quad.easeOut",
    });
  }

  /** Beat 3: a snow globe pops up over the King and Santa's joy, a star, falls from the sky into it. */
  private trap() {
    this.standoff();
    this.globe.setVisible(true).setPosition(GLOBE_X, GLOBE_Y).setScale(0);
    this.tweens.add({ targets: this.globe, scale: 2, duration: 400, ease: "Back.easeOut" });
    this.joy.setVisible(true).setPosition(-20, -160).setScale(2);
    this.tweens.add({
      targets: this.joy,
      x: GLOBE_X,
      y: JOY_Y,
      delay: 500,
      duration: 900,
      ease: "Quad.easeIn",
    });
    this.tweens.add({
      targets: this.globe,
      angle: { from: -6, to: 6 },
      delay: 1400,
      duration: 90,
      yoyo: true,
      repeat: 3,
    });
  }

  /** Beat 4: an elf appears in the glass beside the joy, and the King carries the globe away. */
  private elves() {
    this.standoff();
    this.globe.setVisible(true).setPosition(GLOBE_X, GLOBE_Y).setScale(2).setAngle(0);
    this.joy
      .setVisible(true)
      .setPosition(GLOBE_X + 8, JOY_Y + 4) // beside her, clear of the rim
      .setScale(1);
    this.aino
      .setVisible(true)
      .setPosition(GLOBE_X - 3, GLOBE_Y - 18) // on the snow inside the glass
      .setAlpha(0);
    this.tweens.add({ targets: this.aino, alpha: 1, duration: 500 });
    const leaving = [this.king, this.crown, this.globe, this.joy, this.aino];
    this.tweens.add({ targets: leaving, x: "+=260", delay: 1600, duration: 1400, ease: "Quad.easeIn" });
  }

  /** Beat 5: the Wichtel throws a cookie at each grump, and each turns pink and smiles. */
  private calm() {
    this.wichtel.setPosition(-46, GROUND).setTexture("wichtel-idle");
    this.grumps.forEach((grump, k) => {
      const [x, y, look] = GRUMPS[k];
      grump.setVisible(true).setPosition(x, y).setTexture(`humbug-${look}-0`);
      this.cookies[k]
        .setVisible(true)
        .setPosition(-40, GROUND - 8)
        .setAlpha(0);
      this.tweens.add({
        targets: this.cookies[k],
        props: { x, y: y - 6, angle: 360 },
        delay: 300 + k * 450,
        duration: 450,
        onStart: () => this.cookies[k].setAlpha(1), // hidden in the Wichtel's hands until its throw
        onComplete: () => {
          this.cookies[k].setVisible(false);
          grump.setTexture(`humbug-${look}-0-calm`);
          this.tweens.add({ targets: grump, y: y - 6, duration: 120, yoyo: true });
        },
      });
    });
  }

  /** The Wichtel and the King face each other, the grumps around him: where beats 3 and 4 start. */
  private standoff() {
    this.wichtel.setPosition(-46, GROUND).setTexture("wichtel-idle");
    this.placeKing(KING_X);
    this.grumps.forEach((grump, k) => grump.setVisible(true).setPosition(GRUMPS[k][0], GRUMPS[k][1]));
  }

  private placeKing(x: number) {
    this.king.setVisible(true).setPosition(x, GROUND).setFlipX(true);
    this.crown.setVisible(true).setPosition(x, GROUND - 32);
  }
}
