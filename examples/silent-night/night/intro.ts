import Phaser from "phaser";
import { IDLE, Story } from "./story";
import { music } from "./music";
import { PLACES } from "./places";

const GROUND = 34; // px below the stage's centre: where everyone stands
const HOME_X = -34; // the Wichtel, beside his hut
const KING_X = 45; // near enough that all fit a 320 px phone at the stage's double size
const GLOBE_X = 9; // the globe floats just above the King's right glove
const GLOBE_Y = 6; // its base
const JOY_Y = GLOBE_Y - 34; // the trapped star, in the middle of the glass
// The King's grumps: [x, y, look], each waddling in behind him.
const GRUMPS: [number, number, string][] = [
  [4, GROUND + 6, "1-2"],
  [68, GROUND + 10, "3-2"],
  [70, GROUND - 14, "5-1"],
];
const LEAVE = 1600; // ms the King stands in beat 4 before he strides off: two bobs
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
export class IntroScene extends Story {
  private wichtel!: Actor;
  king!: Actor; // read by tests
  private globe!: Actor;
  private joy!: Actor;
  private aino!: Actor;
  private grumps!: Actor[];
  private cookies!: Actor[];

  constructor() {
    super("intro", CAPTIONS, "A key or a tap: into the night");
  }

  /** Every actor, made once on the stage, drawn in the order made; each beat places the ones it shows. */
  protected cast(stage: Phaser.GameObjects.Container) {
    const at = (key: string) => {
      const actor = this.add.image(0, 0, key).setOrigin(0.5, 1);
      stage.add(actor);
      return actor;
    };
    const firs = [
      at("fir-snowy").setPosition(-84, GROUND - 6),
      at("fir-mid-dusted").setPosition(-30, GROUND - 10),
    ];
    const hut = at("hut-lit").setPosition(-62, GROUND);
    this.joy = at("star").setOrigin(0.5);
    this.aino = at("aino");
    this.globe = at("globe");
    this.grumps = GRUMPS.map(([, , look]) => at(`humbug-${look}-0`));
    this.king = at("king");
    this.wichtel = at("wichtel-idle");
    this.cookies = GRUMPS.map(() => at("cookie").setOrigin(0.5));
    for (const actor of [hut, this.king, this.wichtel]) this.shade(stage, actor, GROUND);
    for (const fir of firs) this.shade(stage, fir, fir.y);
    this.grumps.forEach((grump, k) => this.shade(stage, grump, GRUMPS[k][1]));
  }

  protected end() {
    this.scene.start("night", {}); // not the data of the night's last start, or it shows the perks again
  }

  protected show(beat: number) {
    for (const actor of [this.joy, this.aino, this.globe, this.king, ...this.grumps, ...this.cookies])
      actor.setVisible(false).setAlpha(1).setScale(1);
    this.king.setTexture("king"); // a beat skipped mid-stride leaves him standing
    const name = BEATS[beat];
    if (name === "home" || name === "calm") music("calm");
    else music("boss", 0, false, PLACES.length - 1); // the King marches in
    this[name]();
  }

  /** Beat 1: the Wichtel walks home to his lit hut. */
  private home() {
    this.wichtel.setPosition(-250, GROUND).setFlipX(false).setTexture("wichtel-idle");
    this.tweens.add({
      targets: this.wichtel,
      x: HOME_X,
      duration: 2200,
      onUpdate: this.stepping(this.wichtel, "wichtel-idle", "wichtel-stride"),
      onComplete: () => this.wichtel.setTexture("wichtel-idle"),
    });
  }

  /** Beat 2: the King marches in from the right, his grumps waddling behind; the Wichtel jumps. */
  private arrive() {
    this.wichtel.setPosition(HOME_X, GROUND).setTexture("wichtel-idle");
    this.placeKing(KING_X + 220);
    this.tweens.add({
      targets: this.king,
      x: KING_X,
      duration: 1600,
      ease: "Quad.easeOut",
      onUpdate: this.stepping(this.king, "king-stride-1", "king-stride-2"),
      onComplete: () => this.bob(this.king.setTexture("king")),
    });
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
    this.bob(this.king);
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
    this.bob(this.king, LEAVE / (2 * IDLE) - 1);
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
    const leaving = [this.king, this.globe, this.joy, this.aino];
    this.tweens.add({
      targets: leaving,
      x: "+=260",
      delay: LEAVE,
      duration: 1400,
      ease: "Quad.easeIn",
      onUpdate: this.stepping(this.king, "king-stride-1", "king-stride-2"),
    });
  }

  /** Beat 5: the Wichtel throws a cookie at each grump, and each turns pink and smiles. */
  private calm() {
    this.wichtel.setPosition(HOME_X, GROUND).setTexture("wichtel-idle");
    this.grumps.forEach((grump, k) => {
      const [x, y, look] = GRUMPS[k];
      grump.setVisible(true).setPosition(x, y).setTexture(`humbug-${look}-0`);
      this.cookies[k]
        .setVisible(true)
        .setPosition(HOME_X + 6, GROUND - 8)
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
    this.wichtel.setPosition(HOME_X, GROUND).setTexture("wichtel-idle");
    this.placeKing(KING_X);
    this.grumps.forEach((grump, k) => grump.setVisible(true).setPosition(GRUMPS[k][0], GRUMPS[k][1]));
  }

  private placeKing(x: number) {
    this.king.setVisible(true).setPosition(x, GROUND);
  }
}
