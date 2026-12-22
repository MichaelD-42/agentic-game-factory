import Phaser from "phaser";
import { play } from "../night/sound";
import catUp from "./rooms/cat-1.webp";
import cat from "./rooms/cat-0.webp";
import fire0 from "./rooms/fire-0.webp";
import fire1 from "./rooms/fire-1.webp";
import fire2 from "./rooms/fire-2.webp";
import land from "./rooms/land.webp";
import place0 from "./rooms/place-0.webp";
import place1 from "./rooms/place-1.webp";
import place2 from "./rooms/place-2.webp";
import place3 from "./rooms/place-3.webp";
import place4 from "./rooms/place-4.webp";
import place5 from "./rooms/place-5.webp";
import place6 from "./rooms/place-6.webp";
import place7 from "./rooms/place-7.webp";
import place8 from "./rooms/place-8.webp";
import big0 from "./rooms/place-big-0.webp";
import big1 from "./rooms/place-big-1.webp";
import big2 from "./rooms/place-big-2.webp";
import big3 from "./rooms/place-big-3.webp";
import big4 from "./rooms/place-big-4.webp";
import big5 from "./rooms/place-big-5.webp";
import big6 from "./rooms/place-big-6.webp";
import big7 from "./rooms/place-big-7.webp";
import big8 from "./rooms/place-big-8.webp";
import room from "./rooms/room.webp";
import pane from "./rooms/window.webp";

// The hut's painted room and the road's painted land, each around its end card's centre, so both keep to the buttons over them.
const ART = {
  "cat-0": cat,
  "cat-1": catUp,
  "fire-0": fire0,
  "fire-1": fire1,
  "fire-2": fire2,
  land,
  "place-0": place0,
  "place-1": place1,
  "place-2": place2,
  "place-3": place3,
  "place-4": place4,
  "place-5": place5,
  "place-6": place6,
  "place-7": place7,
  "place-8": place8,
  "place-big-0": big0,
  "place-big-1": big1,
  "place-big-2": big2,
  "place-big-3": big3,
  "place-big-4": big4,
  "place-big-5": big5,
  "place-big-6": big6,
  "place-big-7": big7,
  "place-big-8": big8,
  room,
  window: pane,
};
export type Card = Phaser.GameObjects.Container;
const ADD = Phaser.BlendModes.ADD;
const PANES = [98, -50, 76, 76] as const; // the window's glass: x, y, width, height
const HEARTH: [number, number] = [-159, 82];
const BURN = 110; // ms a flame shows
const BREATH = 1100; // ms the cat breathes in, and out
const BULB = 12; // px between two lights on the string
const BULBS = [0xfde68a, 0xff6a5a, 0x7fd0ff, 0x7fe08a];
const BLINK = 700; // ms between two changes of the lights
export const EDGE = 480; // px from the centre the pictures reach to each side

/** How far the string of lights hangs at x: as it is painted. */
const sag = (x: number) => -60 + Math.sin(((((x % 60) + 60) % 60) / 60) * Math.PI) * 9;

export function loadRooms(scene: Phaser.Scene) {
  for (const [key, url] of Object.entries(ART))
    if (!scene.textures.exists(`room-${key}`)) scene.load.image(`room-${key}`, url);
}

/** The hut from inside, under everything on `card`: a fire that flickers, a cat asleep, snow past the window, a string of
 * lights that blink. */
export class Room {
  private readonly fire: Phaser.GameObjects.Image;
  private readonly glow: Phaser.GameObjects.Image;
  private readonly cat: Phaser.GameObjects.Image;
  readonly heart: Phaser.GameObjects.Image; // over the cat once it is petted, read by tests
  private readonly aurora: Phaser.GameObjects.TileSprite;
  private readonly snow: Phaser.GameObjects.TileSprite;
  private readonly bulbs: Phaser.GameObjects.Rectangle[] = [];

  constructor(scene: Phaser.Scene, card: Card) {
    const { add } = scene;
    const at = (key: string, x: number, y: number) => add.image(x, y, `room-${key}`).setOrigin(0);
    this.aurora = add
      .tileSprite(...PANES, "aurora")
      .setOrigin(0)
      .setBlendMode(ADD)
      .setAlpha(0.5);
    this.snow = add.tileSprite(...PANES, "flakes").setOrigin(0);
    this.fire = at("fire-0", -183, 99).setOrigin(0, 1);
    this.glow = add
      .image(...HEARTH, "pool")
      .setBlendMode(ADD)
      .setTint(0xff7a20);
    this.cat = at("cat-0", -120, 114).setOrigin(0.5, 1);
    this.heart = add.image(-146, 100, "heart").setAlpha(0);
    this.cat.setInteractive({ useHandCursor: true }).on("pointerdown", () => this.pet(scene));
    for (let x = -EDGE + BULB / 2; x < EDGE; x += BULB)
      this.bulbs.push(add.rectangle(x, sag(x) + 2, 2, 3, BULBS[this.bulbs.length % BULBS.length]));
    card.addAt(
      [
        at("room", -EDGE, -240),
        this.aurora,
        this.snow,
        at("window", 89, -59),
        this.fire,
        this.glow,
        this.cat,
        this.heart,
        ...this.bulbs,
      ],
      0,
    );
  }

  /** It purrs, arches its back, and a heart rises. */
  private pet(scene: Phaser.Scene) {
    play("purr");
    scene.tweens.killTweensOf([this.cat, this.heart]);
    scene.tweens.add({
      targets: this.cat,
      scaleY: { from: 1.2, to: 1 },
      duration: 500,
      ease: "Back.easeOut",
    });
    scene.tweens.add({
      targets: this.heart,
      x: { from: -146, to: -156 }, // beside an elf's bubble, not over her lines
      y: { from: 100, to: 76 },
      alpha: { from: 1, to: 0 },
      duration: 1400,
    });
  }

  draw(now: number) {
    this.fire.setTexture(`room-fire-${Math.floor(now / BURN) % 3}`);
    this.glow
      .setAlpha(0.34 + 0.05 * Math.sin(now / 90) + 0.03 * Math.sin(now / 37))
      .setScale(2.6 + 0.08 * Math.sin(now / 130));
    this.cat.setTexture(`room-cat-${Math.floor(now / BREATH) % 2}`);
    this.aurora.setTilePosition(Math.round(now / 90), 20);
    this.snow.setTilePosition(Math.round(Math.sin(now / 1700) * 5), Math.round(-now / 45));
    const beat = Math.floor(now / BLINK);
    this.bulbs.forEach((bulb, k) => bulb.setAlpha((k + beat) % 3 === 0 ? 0.35 : 1));
  }
}
