import Phaser from "phaser";
import { IDLE, Story, WALK } from "./story";
import { music } from "./music";
import { PLACES } from "./places";

const GROUND = 34; // px below the stage's centre: where everyone stands
const HOME_X = -26; // the Wichtel, beside his hut
const KING_X = 45; // near enough that all fit a 320 px phone at the stage's double size
const GLOBE_X = -3; // the globe floats just above the King's right glove
const GLOBE_Y = 17; // its base
const JOY_Y = GLOBE_Y - 32; // the trapped star, in the middle of the glass
// The King's grumps: [x, y, look], each waddling in behind him.
const GRUMPS: [number, number, string][] = [
  [4, GROUND + 6, "1-2"],
  [64, GROUND + 10, "3-2"],
  [64, GROUND - 14, "5-1"],
];
const PERCH = [-8, GROUND + 14] as const; // where the robin sits
const ELVES = ["aino", "eetu", "lumi", "pipari", "tahti"];
const LEAVE = 2100; // ms the King stands in beat 4 before he strides off: each elf has shown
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
  private hut!: Actor;
  private firs!: Actor[];
  private robin!: Actor;

  constructor() {
    super("intro", CAPTIONS, "A key or a tap: into the night");
  }

  /** Every actor, made once on the stage, drawn in the order made; each beat places the ones it shows. */
  protected cast(stage: Phaser.GameObjects.Container) {
    const at = (key: string) => this.actor(stage, key);
    this.firs = [
      at("fir-snowy").setPosition(-84, GROUND - 6),
      at("fir-mid-dusted").setPosition(-30, GROUND - 10),
    ];
    this.hut = at("hut-far").setPosition(-55, GROUND);
    this.robin = at("robin");
    this.king = at("king"); // behind the globe he holds up
    this.joy = at("xmas-star").setOrigin(0.5);
    this.aino = at("aino");
    this.globe = at("globe");
    this.grumps = GRUMPS.map(([, , look]) => at(`humbug-${look}-0`));
    this.wichtel = at("wichtel-idle");
    this.cookies = GRUMPS.map(() => at("cookie").setOrigin(0.5));
    for (const actor of [this.hut, this.king, this.wichtel]) this.shade(stage, actor, GROUND);
    for (const fir of this.firs) this.shade(stage, fir, fir.y);
    this.grumps.forEach((grump, k) => this.shade(stage, grump, GRUMPS[k][1]));
  }

  protected enliven() {
    this.life.smokes(this.hut);
    for (const fir of this.firs) this.life.wind(fir);
  }

  protected end() {
    this.scene.start("night", {}); // not the data of the night's last start, or it shows the perks again
  }

  protected show(beat: number) {
    for (const actor of [this.joy, this.aino, this.globe, this.king, ...this.grumps, ...this.cookies])
      actor.setVisible(false).setAlpha(1).setScale(1);
    this.king.setTexture("king"); // a beat skipped mid-stride leaves him standing
    const name = BEATS[beat];
    if (name === "home" || name === "calm") music("home");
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
      onUpdate: this.stepping(this.wichtel, ...WALK),
      onComplete: () => this.wave(),
    });
    this.life.robin(this.robin, ...PERCH);
  }

  /** He waves at the robin, and it at him with a heart. */
  private wave() {
    this.flick(this.wichtel, 160, "wichtel-throw", "wichtel-idle", "wichtel-throw", "wichtel-idle");
    this.after(300, () => this.life.hearts(PERCH[0] + 3, PERCH[1] - 14, 1));
  }

  /** Beat 2: the King marches in from the right, his grumps waddling behind; the Wichtel jumps. */
  private arrive() {
    this.wichtel.setPosition(HOME_X, GROUND).setTexture("wichtel-idle");
    this.king.setVisible(true).setPosition(KING_X + 220, GROUND);
    this.stomp(6);
    this.life.robin(this.robin, ...PERCH);
    this.after(500, () => this.life.scare());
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
    this.tweens.add({ targets: this.globe, scale: 1, duration: 400, ease: "Back.easeOut" });
    this.joy.setVisible(true).setPosition(-20, -160).setTexture("xmas-star");
    this.tweens.add({
      targets: this.joy,
      x: GLOBE_X,
      y: JOY_Y,
      delay: 500,
      duration: 900,
      ease: "Quad.easeIn",
    });
    for (let ms = 520; ms < 1380; ms += 45) this.after(ms, () => this.life.trail(this.joy.x, this.joy.y - 4));
    this.after(1400, () => this.life.burst(GLOBE_X, JOY_Y));
    this.after(1900, () => this.gloat());
    this.tweens.add({
      targets: this.globe,
      angle: { from: -6, to: 6 },
      delay: 1400,
      duration: 90,
      yoyo: true,
      repeat: 3,
    });
  }

  /** The King champs with glee, and his grumps hop. */
  private gloat() {
    this.flick(this.king, 170, "king-chomp-1", "king-chomp-2", "king-chomp-1", "king-chomp-2", "king");
    this.tweens.add({
      targets: this.grumps,
      y: "-=5",
      duration: 130,
      yoyo: true,
      repeat: 2,
      ease: "Quad.easeOut",
    });
  }

  /** Beat 4: elf after elf appears in the glass beside the joy, and the King carries the globe away. */
  private elves() {
    this.standoff();
    this.bob(this.king, Math.floor(LEAVE / (2 * IDLE)) - 1);
    this.globe.setVisible(true).setPosition(GLOBE_X, GLOBE_Y).setAngle(0);
    this.joy
      .setVisible(true)
      .setPosition(GLOBE_X + 13, JOY_Y - 6) // beside her, clear of the rim
      .setTexture("star");
    this.aino
      .setVisible(true)
      .setPosition(GLOBE_X - 3, GLOBE_Y - 15) // on the snow inside the glass
      .setAlpha(0);
    this.tweens.add({ targets: this.aino, alpha: 1, duration: 250 });
    ELVES.forEach((elf, k) =>
      this.after(k * 400, () => {
        this.aino.setTexture(elf);
        this.life.burst(this.aino.x, this.aino.y - 12, 8, 34);
      }),
    );
    this.grumps.forEach((grump, k) =>
      this.tweens.add({
        targets: grump,
        x: "+=260",
        delay: LEAVE + 150 + k * 120,
        duration: 1400,
        ease: "Quad.easeIn",
        onStart: () => grump.setFlipX(false),
        onUpdate: this.stepping(grump, `humbug-${GRUMPS[k][2]}-0`, `humbug-${GRUMPS[k][2]}-1`),
      }),
    );
    this.after(LEAVE, () => this.stomp(4));
    this.tweens.add({
      targets: [this.king, this.globe, this.joy, this.aino],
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
        onStart: () => {
          this.cookies[k].setAlpha(1); // hidden in the Wichtel's hands until its throw
          this.flick(this.wichtel, 180, "wichtel-throw", "wichtel-idle");
        },
        onComplete: () => {
          this.cookies[k].setVisible(false);
          grump.setTexture(`humbug-${look}-0-calm`);
          this.life.hearts(x, y - 24);
          this.life.burst(x, y - 10, 8, 40);
          this.tweens.add({
            targets: grump,
            y: y - 6,
            duration: 160,
            yoyo: true,
            repeat: -1,
            repeatDelay: 240,
          });
          this.idle(grump, `humbug-${look}-0-calm`, `humbug-${look}-1-calm`);
        },
      });
    });
  }

  /** The Wichtel and the King face each other, the grumps around him: where beats 3 and 4 start. */
  private standoff() {
    this.wichtel.setPosition(HOME_X, GROUND).setTexture("wichtel-idle");
    this.king.setVisible(true).setPosition(KING_X, GROUND);
    this.grumps.forEach((grump, k) =>
      grump.setVisible(true).setPosition(GRUMPS[k][0], GRUMPS[k][1]).setFlipX(true),
    );
  }
}
