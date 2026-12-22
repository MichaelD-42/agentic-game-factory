import type Phaser from "phaser";
import { WALK, type Story } from "./story";

type Actor = Phaser.GameObjects.Image;
/** Whom the ending's earlier beats made. */
type Cast = { hut: Actor; gift: Actor; wichtel: Actor; king: Actor };

const GROUND = 34; // px below the stage's centre: where everyone stands
const HUT_X = -44;
const KING_X = 54;
const ELVES = ["aino", "eetu", "lumi", "pipari", "tahti"];
const GUESTS: [number, number][] = [
  [8, GROUND + 5],
  [15, GROUND + 16],
  [35, GROUND + 16],
  [43, GROUND + 5],
]; // each dancing grump's feet, round the tree
const TREE: [number, number] = [25, GROUND - 1];
const FRIENDS = [-65, -52, -39, -26, -13]; // px: where each elf stands in front of the hut at the end
const FRONT = GROUND + 16;
const BACK = GROUND - 12; // px: the hut at the end, behind them
const FOUND = -12; // px: where he finds his present
const LIFT = 34; // px over his feet he holds it up
const HOP = 4; // px the dancers hop
const BURSTS: [number, number][] = [
  [-40, -28],
  [2, -36],
  [-62, -14],
  [-16, -20],
]; // px: where the lights go off

/** The ending's last picture: the Wichtel home with his present, the elves, the smiling King, and grumps dancing round a tree. */
export class Reunion {
  readonly actors: Actor[]; // whom only this beat shows
  private readonly story: Story;
  private readonly cast: Cast;
  private readonly tree: Actor;
  private readonly guests: Actor[]; // calmed grumps, dancing round the tree
  private readonly friends: Actor[]; // the elves, back on the ground

  /** `at` makes an actor on the stage. */
  constructor(story: Story, at: (key: string) => Actor, cast: Cast) {
    this.story = story;
    this.cast = cast;
    this.tree = at("xmas-tree-0").setPosition(...TREE);
    this.guests = GUESTS.map(([x, y], k) => at(`party-${k}-0`).setPosition(x, y));
    this.friends = ELVES.map((elf, k) => at(elf).setPosition(FRIENDS[k], FRONT));
    this.actors = [this.tree, ...this.guests, ...this.friends];
  }

  /** As the intro began, the Wichtel walks home, finds the present by his hut and holds it up for joy; the elves, the
   * calmed King and the grumps dancing round the tree are all there. */
  play() {
    this.party();
    this.cast.hut.setVisible(true).setPosition(HUT_X, BACK);
    this.cast.gift.setVisible(true).setPosition(FOUND, GROUND - 4);
    this.cast.wichtel
      .setVisible(true)
      .setPosition(-250, GROUND - 4)
      .setFlipX(false)
      .setTexture("wichtel-idle");
    this.story.tweens.add({
      targets: this.cast.wichtel,
      x: FOUND,
      duration: 2000,
      onUpdate: this.story.stepping(this.cast.wichtel, ...WALK),
      onComplete: () => this.cheer(),
    });
  }

  /** He lifts his present over his head and hops with it, and lights burst in the sky. */
  private cheer() {
    this.cast.wichtel.setTexture("wichtel-front-0-throw");
    this.story.tweens.add({
      targets: this.cast.gift,
      y: GROUND - 4 - LIFT,
      duration: 260,
      ease: "Back.easeOut",
    });
    this.story.tweens.add({
      targets: [this.cast.wichtel, this.cast.gift],
      y: "-=6",
      delay: 300,
      duration: 170,
      yoyo: true,
      repeat: -1,
      repeatDelay: 500,
      ease: "Quad.easeOut",
    });
    this.story.life.hearts(FOUND, GROUND - 60);
    let k = 0;
    this.story.time.addEvent({
      delay: 750,
      loop: true,
      callback: () => this.story.life.burst(...BURSTS[k++ % BURSTS.length], 16, 44),
    });
  }

  /** Everyone who came: the King bobs, the elves stand by, the grumps hop round the tree all together. */
  private party() {
    this.cast.king
      .setVisible(true)
      .setPosition(KING_X, GROUND - 6)
      .setTexture("king-calm");
    this.story.bob(this.cast.king);
    this.tree.setVisible(true);
    this.friends.forEach((friend, k) => friend.setVisible(true).setTexture(ELVES[k]));
    let turn = 0;
    this.story.time.addEvent({
      delay: 450,
      loop: true,
      callback: () => {
        this.friends.forEach((friend, k) =>
          friend.setTexture(k === turn % ELVES.length ? `${ELVES[k]}-up` : ELVES[k]),
        ); // a wave runs along them
        turn++;
      },
    });
    this.story.after(1200, () => this.story.life.hearts(KING_X, GROUND - 70));
    this.guests.forEach((guest, k) => {
      guest.setVisible(true).setY(GUESTS[k][1]);
      this.story.idle(guest, `party-${k}-0`, `party-${k}-1`);
      this.story.tweens.add({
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
