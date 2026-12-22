import Phaser from "phaser";
import { IDLE, Story } from "./story";
import { music } from "./music";

const GROUND = 34; // px below the stage's centre: where everyone stands
const KING_X = 40;
const HAND: [number, number] = [KING_X - 21, GROUND - 16]; // his right glove, where the globe sits
const HUT_X = -44;
const FLY_Y = -10; // the sleigh's height over the hut
const SEATS = [-4, 4, 12, 20]; // px from the sleigh's middle: where each elf sits, Santa in front at -16
const ELVES = ["aino", "eetu", "lumi", "tahti"];
const GUESTS: [number, number][] = [
  [-6, GROUND + 6],
  [8, GROUND + 13],
  [24, GROUND + 13],
  [38, GROUND + 6],
]; // each dancing grump's feet, round the tree
const TREE: [number, number] = [16, GROUND + 2];
const FRIENDS = [-68, -56, -44, -32]; // px: where each elf stands in front of the hut at the end
const FRONT = GROUND + 13;
const HOP = 4; // px the dancers hop
const BEATS = ["crack", "freed", "aboard", "present", "home"] as const; // each beat's method, in order
const CAPTIONS = [
  "The King's snow globe cracks. He smiles!",
  "Santa steps out, laughing.",
  "Aino, Eetu, Lumi and Tähti climb aboard.",
  "A present lands at the Wichtel's door.",
  "Christmas Eve in Lapland. Silent night.",
];

type Actor = Phaser.GameObjects.Image;

/** After night 5, or from the hut: the ending in five short animated beats, as the intro tells the start; then the credits. */
export class EndingScene extends Story {
  private hut!: Actor;
  private wichtel!: Actor;
  private king!: Actor;
  private globe!: Actor;
  private sparks!: Actor[];
  private ride!: Phaser.GameObjects.Container; // the sleigh and everyone in it
  private santa!: Actor;
  private elves!: Actor[];
  private gift!: Actor;
  private tree!: Actor;
  private guests!: Actor[]; // calmed grumps, dancing round the tree in the last beat
  private friends!: Actor[]; // the elves, back on the ground for it
  private actors!: Actor[]; // every one a beat places

  constructor() {
    super("ending", CAPTIONS, "A key or a tap: credits");
  }

  /** Every actor, made once on the stage, drawn in the order made; each beat places the ones it shows. */
  protected cast(stage: Phaser.GameObjects.Container) {
    const at = (key: string, into = stage) => {
      const actor = this.add.image(0, 0, key).setOrigin(0.5, 1);
      into.add(actor);
      return actor;
    };
    const fir = at("fir-snowy").setPosition(-80, GROUND - 6);
    this.hut = at("hut-lit");
    this.gift = at("gift-big");
    this.king = at("king");
    this.tree = at("xmas-tree-0").setPosition(...TREE);
    this.globe = at("globe-santa");
    this.sparks = Array.from({ length: 8 }, () => at("spark").setOrigin(0.5));
    this.wichtel = at("wichtel-idle");
    this.guests = GUESTS.map(([x, y], k) => at(`party-${k}-0`).setPosition(x, y));
    this.friends = ELVES.map((elf, k) => at(elf).setPosition(FRIENDS[k], FRONT));
    this.ride = this.add.container(0, 0);
    stage.add(this.ride);
    this.elves = ELVES.map((elf) => at(elf, this.ride)); // behind the sleigh's side, so they sit in it
    this.santa = at("santa");
    at("sleigh-flying", this.ride).setPosition(0, 0);
    for (const actor of [this.hut, this.gift, this.king, this.wichtel, this.santa])
      this.shade(stage, actor, GROUND);
    const party = [this.tree, ...this.guests, ...this.friends];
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

  protected end() {
    this.scene.start("credits");
  }

  protected show(beat: number) {
    for (const actor of this.actors) actor.setVisible(false).setAlpha(1).setScale(1).setAngle(0);
    this.ride.setVisible(false).setPosition(0, GROUND);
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
    if (ride) to.addAt(actor, ELVES.length);
    else to.add(actor);
  }

  /** Swaps two frames while the beat lasts: a laugh, an idle bob. */
  private idle(actor: Actor, a: string, b: string) {
    this.time.addEvent({
      delay: IDLE,
      loop: true,
      callback: () => actor.setTexture(actor.texture.key === a ? b : a),
    });
  }

  /** Beat 1: the King stomps, the globe in his glove shakes and pops in a burst of glitter, and he turns pink and smiles. */
  private crack() {
    this.king.setVisible(true).setPosition(KING_X, GROUND).setTexture("king");
    this.tweens.add({ targets: this.king, y: GROUND - 2, duration: 200, yoyo: true, repeat: 2 });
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
    this.tweens.add({ targets: this.king, y: GROUND - 8, duration: 160, yoyo: true, ease: "Quad.easeOut" });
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
      onComplete: () => this.idle(this.santa, "santa", "santa-laugh"),
    });
  }

  /** Beat 3: Santa sits in front of his sleigh, the four elves hop in one by one, and it rises. */
  private aboard() {
    this.ride.setVisible(true);
    this.stage(this.santa, true);
    this.santa.setVisible(true).setPosition(-16, -6).setTexture("santa");
    this.idle(this.santa, "santa", "santa-laugh");
    this.elves.forEach((elf, k) => {
      elf.setVisible(true).setPosition(-250, 0);
      this.tweens.add({ targets: elf, x: SEATS[k], delay: 200 + k * 400, duration: 700 });
      this.tweens.add({
        targets: elf,
        y: { from: 0, to: -24 },
        delay: 500 + k * 400,
        duration: 200,
        yoyo: true,
        ease: "Quad.easeOut",
        onComplete: () => elf.setY(-6),
      });
    });
    this.tweens.add({ targets: this.ride, y: GROUND - 50, delay: 2200, duration: 950, ease: "Quad.easeIn" });
  }

  /** Beat 4: the sleigh flies over the Wichtel's hut and a present drops to his door. */
  private present() {
    this.hut.setVisible(true).setPosition(HUT_X, GROUND);
    this.stage(this.santa, true);
    this.santa.setVisible(true).setPosition(-16, -6);
    this.elves.forEach((elf, k) => elf.setVisible(true).setPosition(SEATS[k], -6));
    this.ride.setVisible(true).setPosition(300, FLY_Y);
    this.tweens.add({ targets: this.ride, x: -300, duration: 2400 }); // over the hut at 1380 ms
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

  /** Beat 5: as the intro began, the Wichtel walks home, finds the present at his door and hops for joy; the elves, the
   * calmed King and the grumps dancing round the tree are all there. */
  private home() {
    this.party();
    this.hut.setVisible(true).setPosition(HUT_X, GROUND);
    this.gift.setVisible(true).setPosition(HUT_X + 26, GROUND);
    this.wichtel.setVisible(true).setPosition(250, GROUND).setFlipX(true).setTexture("wichtel-idle");
    this.tweens.add({
      targets: this.wichtel,
      x: HUT_X + 34,
      duration: 2000,
      onUpdate: this.stepping(this.wichtel, "wichtel-idle", "wichtel-stride"),
      onComplete: () => {
        this.wichtel.setTexture("wichtel-idle");
        this.tweens.add({ targets: this.wichtel, y: GROUND - 8, duration: 140, yoyo: true, repeat: 1 });
        this.idle(this.wichtel, "wichtel-idle", "wichtel-bob");
      },
    });
  }
  /** Everyone who came: the King bobs, the elves stand by, the grumps hop round the tree all together. */
  private party() {
    this.king
      .setVisible(true)
      .setPosition(KING_X + 16, GROUND)
      .setTexture("king-calm");
    this.bob(this.king);
    this.tree.setVisible(true);
    for (const friend of this.friends) friend.setVisible(true);
    this.guests.forEach((guest, k) => {
      guest.setVisible(true).setY(GUESTS[k][1]);
      this.idle(guest, `party-${k}-0`, `party-${k}-1`);
      this.tweens.add({
        targets: guest,
        y: GUESTS[k][1] - HOP,
        duration: 230,
        yoyo: true,
        repeat: -1,
        ease: "Quad.easeOut",
      });
    });
  }
}
