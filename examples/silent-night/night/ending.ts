import Phaser from "phaser";
import { Reunion } from "./reunion";
import { Story } from "./story";
import { music } from "./music";

const GROUND = 34; // px below the stage's centre: where everyone stands
const KING_X = 40;
const HAND: [number, number] = [KING_X - 26, GROUND - 22]; // his right glove, where the globe sits
const HUT_X = -44;
const FLY_Y = -10; // the sleigh's height over the hut
const SEATS = [-7, 1, 9, 17, 26]; // px from the sleigh's middle: where each elf sits, Santa in front at -30
const ELVES = ["aino", "eetu", "lumi", "pipari", "tahti"];
const DEER = [-56, -86]; // px from the sleigh's middle: the two who pull it
const BEATS = ["crack", "freed", "aboard", "present", "home"] as const; // each beat's method, in order
const CAPTIONS = [
  "The King's snow globe cracks. He smiles!",
  "Santa steps out, laughing.",
  "The five elves climb aboard.",
  "A present lands at the Wichtel's door.",
  "Christmas Eve in Lapland. Silent night.",
];

type Actor = Phaser.GameObjects.Image;

/** After night 5, or from the hut: the ending in five short animated beats, as the intro tells the start; then the credits. */
export class EndingScene extends Story {
  hut!: Actor;
  wichtel!: Actor;
  king!: Actor;
  private globe!: Actor;
  private sparks!: Actor[];
  private ride!: Phaser.GameObjects.Container; // the sleigh and everyone in it
  private santa!: Actor;
  private elves!: Actor[];
  gift!: Actor;
  private reunion!: Reunion;
  private deer!: Actor[];
  private fir!: Actor;
  private robin!: Actor;
  private actors!: Actor[]; // every one a beat places

  constructor() {
    super("ending", CAPTIONS, "A key or a tap: credits");
  }

  /** Every actor, made once on the stage, drawn in the order made; each beat places the ones it shows. */
  protected cast(stage: Phaser.GameObjects.Container) {
    const at = (key: string, into = stage) => this.actor(into, key);
    this.fir = at("fir-snowy").setPosition(-80, GROUND - 14);
    const { fir } = this;
    this.hut = at("hut-far");
    this.gift = at("gift-big");
    this.king = at("king");
    this.globe = at("globe-santa");
    this.sparks = Array.from({ length: 8 }, () => at("spark").setOrigin(0.5));
    this.wichtel = at("wichtel-idle");
    this.reunion = new Reunion(this, at, this);
    this.robin = at("robin").setVisible(false);
    this.ride = this.add.container(0, 0);
    stage.add(this.ride);
    this.deer = DEER.map((x) => at("galloper", this.ride).setPosition(x, 0).setFlipX(true));
    this.elves = ELVES.map((elf) => at(elf, this.ride)); // behind the sleigh's side, so they sit in it
    this.santa = at("santa");
    at("sleigh-flying", this.ride).setPosition(0, 0);
    for (const actor of [this.hut, this.gift, this.king, this.wichtel, this.santa])
      this.shade(stage, actor, GROUND);
    const party = this.reunion.actors;
    for (const actor of [fir, ...party]) this.shade(stage, actor, actor.y);
    this.actors = [
      this.hut,
      this.gift,
      this.king,
      this.globe,
      this.wichtel,
      this.santa,
      ...this.sparks,
      ...party,
    ];
  }

  protected enliven() {
    this.life.smokes(this.hut);
    this.life.wind(this.fir);
  }

  protected end() {
    this.scene.start("credits");
  }

  protected show(beat: number) {
    for (const actor of this.actors) actor.setVisible(false).setAlpha(1).setScale(1).setAngle(0);
    this.ride.setVisible(false).setPosition(0, GROUND);
    this.hut.setY(GROUND);
    this.stage(this.santa); // back on the stage, if the last beat seated him
    music("home");
    this[BEATS[beat]]();
  }

  /** Moves an actor out of the sleigh onto the stage, or into the sleigh with `ride`. */
  private stage(actor: Actor, ride = false) {
    const from = actor.parentContainer;
    const to = ride ? this.ride : (this.ride.parentContainer as Phaser.GameObjects.Container);
    if (from === to) return;
    from.remove(actor);
    if (ride) to.addAt(actor, DEER.length + ELVES.length);
    else to.add(actor);
  }

  /** Beat 1: the King stomps, the globe in his glove shakes and pops in a burst of glitter, and he turns pink and smiles. */
  private crack() {
    this.king.setVisible(true).setPosition(KING_X, GROUND).setTexture("king");
    this.tweens.add({ targets: this.king, y: GROUND - 3, duration: 140, yoyo: true, repeat: 3 });
    this.stomp(4);
    this.globe.setVisible(true).setPosition(...HAND);
    this.tweens.add({
      targets: this.globe,
      angle: { from: -8, to: 8 },
      delay: 500,
      duration: 90,
      yoyo: true,
      repeat: 4,
      onComplete: () => this.pop(),
    });
  }

  private pop() {
    this.globe.setVisible(false);
    this.sparks.forEach((spark, k) => {
      const a = (k / this.sparks.length) * Math.PI * 2;
      spark
        .setVisible(true)
        .setPosition(HAND[0], HAND[1] - 12)
        .setTint(k % 2 ? 0xf472b6 : 0xeef4f8);
      this.tweens.add({
        targets: spark,
        x: HAND[0] + Math.cos(a) * 24,
        y: HAND[1] - 12 + Math.sin(a) * 24,
        alpha: 0,
        duration: 600,
      });
    });
    this.king.setTexture("king-calm").setY(GROUND);
    this.life.burst(HAND[0], HAND[1] - 12, 24, 90);
    for (const ms of [250, 900, 1550]) this.after(ms, () => this.life.hearts(KING_X, GROUND - 66, 3));
    this.tweens.add({
      targets: this.king,
      y: GROUND - 8,
      duration: 160,
      yoyo: true,
      repeat: 2,
      ease: "Quad.easeOut",
    });
  }

  /** Beat 2: Santa grows out of the broken globe, steps down and laughs; the King bobs, smiling. */
  private freed() {
    this.king.setVisible(true).setPosition(KING_X, GROUND).setTexture("king-calm");
    this.bob(this.king);
    this.santa.setVisible(true).setPosition(HAND[0], HAND[1]).setScale(0.3).setTexture("santa");
    this.tweens.add({ targets: this.santa, scale: 1, duration: 500, ease: "Back.easeOut" });
    this.tweens.add({
      targets: this.santa,
      x: -20,
      y: GROUND,
      delay: 600,
      duration: 600,
      onComplete: () => {
        this.life.thump(-20, GROUND);
        this.idle(this.santa, "santa", "santa-laugh");
        this.tweens.add({ targets: this.santa, y: GROUND - 2, duration: 130, yoyo: true, repeat: -1 }); // his belly shakes
      },
    });
    this.life.burst(HAND[0], HAND[1] - 12);
    for (const ms of [1300, 2100]) this.after(ms, () => this.life.hearts(-20, GROUND - 42));
  }

  /** Beat 3: Santa sits in front of his sleigh, the five elves hop in one by one, and it rises. */
  private aboard() {
    this.ride.setVisible(true);
    this.stage(this.santa, true);
    this.santa.setVisible(true).setPosition(-30, -12).setTexture("santa");
    this.idle(this.santa, "santa", "santa-laugh");
    this.elves.forEach((elf, k) => {
      elf.setVisible(true).setPosition(-250, 0);
      this.tweens.add({
        targets: elf,
        x: SEATS[k],
        delay: 200 + k * 400,
        duration: 700,
        onUpdate: this.stepping(elf, `${ELVES[k]}-step-0`, `${ELVES[k]}-step-1`),
      });
      this.tweens.add({
        targets: elf,
        y: { from: 0, to: -24 },
        delay: 500 + k * 400,
        duration: 200,
        yoyo: true,
        ease: "Quad.easeOut",
        onComplete: () => {
          elf.setY(-12).setTexture(`${ELVES[k]}-up`);
          this.after(500, () => elf.setTexture(ELVES[k]));
          this.life.burst(SEATS[k], GROUND - 26, 6, 34);
        },
      });
    });
    this.tweens.add({ targets: this.ride, y: GROUND - 50, delay: 2200, duration: 950, ease: "Quad.easeIn" });
    this.after(2200, () => this.fly());
  }

  /** The reindeer gallop, and the sleigh leaves glitter behind. */
  private fly() {
    this.time.addEvent({
      delay: 60,
      loop: true,
      callback: () => {
        const step = Math.floor(this.time.now / 120);
        this.deer.forEach((deer, k) => deer.setTexture((step + k) % 2 ? "galloper-1" : "galloper"));
        if (Math.abs(this.ride.x) < 120)
          this.life.trail(this.ride.x + 24 + (step % 3) * 5, this.ride.y - (step % 4) * 4);
      },
    });
  }

  /** Beat 4: the sleigh flies over the Wichtel's hut and a present drops to his door. */
  private present() {
    this.hut.setVisible(true).setPosition(HUT_X, GROUND);
    this.stage(this.santa, true);
    this.santa.setVisible(true).setPosition(-30, -12);
    this.elves.forEach((elf, k) => elf.setVisible(true).setPosition(SEATS[k], -12));
    this.ride.setVisible(true).setPosition(300, FLY_Y);
    this.tweens.add({ targets: this.ride, x: -300, duration: 2400 }); // over the hut at 1380 ms
    this.tweens.add({
      targets: this.ride,
      y: FLY_Y - 6,
      duration: 600,
      yoyo: true,
      repeat: 1,
      ease: "Sine.easeInOut",
    });
    this.fly();
    this.life.robin(this.robin, 20, GROUND + 10);
    this.after(1640, () => this.life.thump(HUT_X + 26, GROUND)); // the present's first bounce
    this.after(2200, () => this.life.burst(HUT_X + 26, GROUND - 20));
    this.gift
      .setVisible(true)
      .setPosition(HUT_X, FLY_Y - 4)
      .setAlpha(0);
    this.tweens.add({
      targets: this.gift,
      y: GROUND,
      x: HUT_X + 26,
      delay: 1380,
      duration: 700,
      ease: "Bounce.easeOut",
      onStart: () => this.gift.setAlpha(1),
    });
  }

  /** Beat 5: everyone is there as the Wichtel finds his present. */
  private home() {
    this.reunion.play();
  }
}
