import { t } from "../lang";
import Phaser from "phaser";
import { bake } from "../night/art";
import { pickKeys } from "../night/cards";
import { DARK, DEAF, FADE, STYLE, endCard } from "../night/sleepy";
import { RADIUS } from "../night/stick";
import { Room } from "./rooms";
import { SHOP, buy, price, type Stash } from "./perks";
import { Tell, button } from "./tell";
import { KEYS, SHELVES, Shop } from "./shop";
import { bubble } from "./bubble";
import { Trimmings } from "./trimmings";
import { kept, save } from "./stash";
import { ELVES, visit } from "./elves";
import { music } from "../night/music";
import { play } from "../night/sound";
import { PAUSER } from "../night/pause";
import { SPEAKER, THUMB, Toggle, reachOut } from "../night/toggles";

const COUNT = 500; // ms tonight's crumbs count up onto the total, done before the hut takes input
const DOOR_X = -4; // px from the title's centre: the middle of the painted door, its sill at 99
const BESIDE: [number, number] = [16, 101]; // where the Wichtel stands, right of it
const SILL = 99;
const INK = "#0b1118"; // round the lines, so they read over the painted wall
const STRIDE = 140; // ms per walk frame, as in the night
const LIGHT = 200; // ms the door lights up before he walks, or he covers it before it shows
const STEP = 300; // ms the Wichtel walks from beside the hut to its door
const GONE = 150; // ms he fades into the doorway, then the night starts
const FREE = ["Santa is free, and so are we!", "Merry Christmas, Wichtel!"]; // the newest elf's, once the King smiles
const ENDING = 5; // nights won before the hut replays the ending

/** Between nights: the Wichtel's hut shows the crumbs kept and sells perks and Workshop unlocks on two shelves; the arrows
 * move as it is drawn, the door over the cards, and past a row's end to the other shelf; a tap chooses too, and a card says what it does; Enter, Space or the Buy button buys it; the
 * Start button or the hut starts the night. */
export class HomeScene extends Phaser.Scene {
  stash!: Stash; // read by tests
  elves!: string[]; // the freed elves' names, read by tests
  speaker!: Toggle; // read by tests
  pauser!: Toggle; // read by tests
  count!: Phaser.GameObjects.Text; // the crumbs kept, read by tests
  tonight!: Phaser.GameObjects.Text; // "+N tonight" over the count after a night, read by tests
  glow!: Phaser.GameObjects.Rectangle; // the door's candlelight as he leaves, read by tests
  wichtel!: Phaser.GameObjects.Image; // read by tests
  shop!: Shop; // read by tests
  bubble?: Phaser.GameObjects.Container; // the newest elf's speech bubble, read by tests
  says?: Phaser.GameObjects.Text; // and her lines in it, read by tests
  trimmings!: Trimmings; // read by tests
  private bought!: boolean; // the night after a buy shows the perks owned
  private credits!: Phaser.GameObjects.Text;
  private ending?: Phaser.GameObjects.Text; // once night 5 is won
  private chosen!: number;
  private gone!: boolean; // the door starts one night: a key and a tap can share a frame
  private halo!: Phaser.GameObjects.Rectangle; // the candlelight spilling round the door, behind him as he steps in
  tell!: Tell; // read by tests
  start!: ReturnType<typeof button>; // read by tests
  private room!: Room;
  private door!: Phaser.GameObjects.Rectangle;
  private frames!: Phaser.GameObjects.Rectangle[]; // each card's of the shelf shown, then the door's

  constructor() {
    super("home");
  }

  /** `tonight`: the crumbs the night just played kept, 0 or missing when the hut opens from the menu. */
  create({ tonight = 0 }: { tonight?: number }) {
    bake(this, RADIUS); // the game can open here, before any night baked the art
    this.stash = kept();
    this.gone = false;
    this.bought = false;
    this.frames = []; // none yet: the first shelf shown chooses the door
    const { text } = endCard(
      this,
      0.5,
      [
        ["Home in the hut", "#fde68a"],
        [tonight > 0 ? t("+{0} tonight", tonight) : "", "#fde68a"],
        ["", "#eef4f8"],
      ],
      DEAF,
    );
    [, this.tonight, this.count] = text.list as Phaser.GameObjects.Text[];
    this.tonight.setY(-9); // clear of the count under it
    this.count.setY(3); // its outline clear of the Start button
    this.inside(text);
    this.trimmings = new Trimmings(this, text, this.stash, Math.min(this.stash.nights, ELVES.length));
    this.welcome(text);
    this.tell = new Tell(this, text, () => this.take(this.chosen));
    this.shop = new Shop(this, text, this.count, (s) => this.turn(s));
    this.door = this.add.rectangle(1, 74, 50, 58); // around the door and the Wichtel beside it, unfilled
    text.add(this.door);
    // a resting mouse must not move the keys' choice off the door, or Enter never starts the night
    this.door
      .setInteractive({ useHandCursor: true })
      .on("pointerdown", () => this.take(this.frames.length - 1));
    this.shop.frames.forEach((frame, i) =>
      frame
        .setInteractive({ useHandCursor: true })
        .on("pointerdown", () => this.choose(this.shop.keys.indexOf(KEYS[i]))),
    );
    this.turn(0);
    const place = () => this.turn(this.shop.shelf, true);
    this.scale.on("resize", place);
    this.events.once("shutdown", () => this.scale.off("resize", place));
    this.speaker = new Toggle(this, SPEAKER);
    this.pauser = new Toggle(this, PAUSER, 1);
    this.credits = this.link(t("C: credits"), "credits");
    this.ending = this.stash.nights >= ENDING ? this.link(t("E: ending"), "ending", 1) : undefined;
    music("calm");
    this.show();
    this.cameras.main.fadeIn(FADE, ...DARK);
    if (tonight > 0) this.countUp(this.stash.crumbs - tonight);
    this.input.enabled = false;
    this.time.delayedCall(DEAF, () => {
      this.input.enabled = true;
      this.input.keyboard?.on("keydown-C", () => this.away("credits"));
      if (this.ending) this.input.keyboard?.on("keydown-E", () => this.away("ending"));
      pickKeys(
        this,
        (by) => this.across(by),
        () => this.take(this.chosen),
        (by) => this.choose(this.shop.down(this.chosen, by)),
      );
    });
  }

  update() {
    this.speaker.draw();
    this.pauser.draw();
    this.room.draw(this.time.now);
    this.trimmings.draw(this.time.now / 1000);
  }

  /** Top left, a tap doing what its key does. */
  private link(label: string, scene: string, nth = 0) {
    const plate = { backgroundColor: "#0b1118", padding: { x: 5, y: 5 } }; // or the string of lights crosses its letters
    const link = this.add.text(4, 0, label, { ...STYLE, color: "#a9bcd6", ...plate });
    const tall = Math.max(link.height + 6, Math.ceil(THUMB / this.scale.zoom)); // room for a thumb
    link.setY(Math.round((nth + 0.5) * tall - link.height / 2));
    return reachOut(link, tall).on("pointerdown", () => this.away(scene));
  }

  private away(scene: string) {
    if (!this.gone) this.scene.start(scene); // once he walks to the door, only the night comes next
  }

  /** The painted room, the Wichtel beside its door, and the door's light, dark until he leaves, between it and him. */
  private inside(card: Phaser.GameObjects.Container) {
    for (const line of card.list as Phaser.GameObjects.Text[]) line.setStroke(INK, 3);
    this.room = new Room(this, card);
    this.start = button(this, 112, t("Start night"), () => this.take(this.frames.length - 1));
    this.start.box.setPosition(0, 25); // under the crumbs kept, over the door
    const light = (w: number, h: number) =>
      this.add.rectangle(DOOR_X, SILL, w, h, 0xfde68a).setOrigin(0.5, 1).setAlpha(0);
    this.halo = light(40, 58);
    this.glow = light(28, 48);
    this.wichtel = this.add.image(...BESIDE, "wichtel-idle").setOrigin(0.5, 1);
    card.add([this.start.box, this.halo, this.glow, this.wichtel]);
  }

  /** The total counts up from `from` to the crumbs kept; done before input, so a buy never races it. */
  private countUp(from: number) {
    const to = this.stash.crumbs;
    this.count.setText(t("{0} crumbs kept", from));
    this.tweens.addCounter({
      from,
      to,
      duration: COUNT,
      onUpdate: (tween) => this.count.setText(t("{0} crumbs kept", Math.round(tween.getValue() ?? to))),
    });
  }

  /** The door glows in candle yellow, the Wichtel walks into it, then the night map opens. */
  private leave() {
    this.tweens.add({ targets: this.glow, alpha: 1, duration: LIGHT });
    this.tweens.add({ targets: this.halo, alpha: 0.35, duration: LIGHT });
    this.wichtel.setFlipX(true); // he faces right; the door is on his left
    this.tweens.add({
      targets: this.wichtel,
      x: DOOR_X,
      y: SILL,
      delay: LIGHT,
      duration: STEP,
      onUpdate: () =>
        this.wichtel.setTexture(Math.floor(this.time.now / STRIDE) % 2 ? "wichtel-stride" : "wichtel-idle"),
      onComplete: () => {
        this.wichtel.setTexture("wichtel-idle");
        this.tweens.add({
          targets: this.wichtel,
          alpha: 0,
          duration: GONE,
          onComplete: () => this.scene.start("map", { bought: this.bought }),
        });
      },
    });
  }

  /** Each freed elf stands in the yard, and the newest says her lines in a bubble beside it; on her first visit, that she moved in. */
  private welcome(yard: Phaser.GameObjects.Container) {
    const freed = ELVES.slice(0, this.stash.nights); // four elves, five nights
    this.elves = freed.map((elf) => elf.name);
    this.bubble = this.says = undefined;
    for (const { sprite, home } of freed) yard.add(this.add.image(...home, sprite).setOrigin(0.5, 1));
    if (this.stash.nights > ELVES.length) visit(this, yard);
    const newest = freed.at(-1);
    if (!newest) return;
    const first = this.stash.met < freed.length;
    if (first) {
      this.stash.met = freed.length;
      save(this.stash);
    }
    const said = bubble(
      this,
      first ? t("{0} moved in!", newest.name) : `${newest.name}:`,
      (this.stash.nights > ELVES.length ? FREE : newest.lines).map((line) => t(line)),
      newest.home,
    );
    [this.bubble, this.says] = [said.bubble, said.says];
    yard.add(said.bubble);
  }

  /** Shows shelf s; the choice stays on the door, or moves to the shelf's first card; `keep`, after a resize, keeps it. */
  private turn(s: number, keep = false) {
    const door = !keep && (this.frames.length === 0 || this.chosen === this.frames.length - 1);
    if (s !== this.shop.shelf) play("choose");
    this.shop.place(s);
    this.tell.place(this.shop.bottom, this.scale.width, this.scale.height > this.scale.width * 1.4);
    this.frames = [...this.shop.keys.map((k) => this.shop.frames[KEYS.indexOf(k)]), this.door];
    if (!keep) this.chosen = door ? this.frames.length - 1 : 0;
    this.show();
  }

  /** Left and right go from card to card, and at a shelf's end, or at the door, to the other shelf. */
  private across(by: number) {
    const door = this.frames.length - 1;
    const next = this.chosen + by;
    if (this.chosen !== door && next >= 0 && next < door) return this.choose(next);
    this.turn((this.shop.shelf + by + SHELVES.length) % SHELVES.length);
    if (this.chosen !== this.frames.length - 1) this.choose(by > 0 ? 0 : this.frames.length - 2);
  }

  private choose(i: number) {
    if (i !== this.chosen) play("choose");
    this.chosen = i;
    this.show();
  }

  /** Buys the shown shelf's i-th card and saves it, or at the door opens the night map. */
  private take(i: number) {
    if (this.gone || i < 0) return; // he is on his way out: no buy behind his back; or a hidden shelf's card
    if (i === this.frames.length - 1) {
      this.gone = true;
      play("door");
      this.leave();
    } else if (buy(this.stash, this.shop.keys[i])) {
      save(this.stash);
      play("take");
      this.bought = true;
      this.shop.paid(KEYS.indexOf(this.shop.keys[i]));
    } else {
      play("refuse");
      this.shop.refused(KEYS.indexOf(this.shop.keys[i]));
    }
    this.show();
  }

  /** The crumbs kept, each perk's tier and price, dimmed when out of reach, and the chosen frame. */
  private show() {
    const { crumbs, perks } = this.stash;
    this.count.setText(t("{0} crumbs kept", crumbs));
    this.shop.show(crumbs, perks);
    const key = this.shop.keys[this.chosen];
    if (this.chosen === this.frames.length - 1) this.tell.door();
    else this.tell.show(t(SHOP[key][2]), price(perks, key), crumbs);
    this.frames.forEach((frame, i) => {
      frame.setStrokeStyle(1, i === this.chosen ? 0xfde68a : 0x6d84a8); // the door's too, so a touch player sees the way out
    });
  }
}
