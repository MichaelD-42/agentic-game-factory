import Phaser from "phaser";
import { Snowfall } from "./snowfall";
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
  room,
  window: pane,
};
type Card = Phaser.GameObjects.Container;
const ADD = Phaser.BlendModes.ADD;
const PANES = [98, -50, 76, 76] as const; // the window's glass: x, y, width, height
const HEARTH: [number, number] = [-159, 82];
const BURN = 110; // ms a flame shows
const BREATH = 1100; // ms the cat breathes in, and out
const BULB = 12; // px between two lights on the string
const BULBS = [0xfde68a, 0xff6a5a, 0x7fd0ff, 0x7fe08a];
const BLINK = 700; // ms between two changes of the lights
const EDGE = 480; // px from the centre the pictures reach to each side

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
  private readonly aurora: Phaser.GameObjects.TileSprite;
  private readonly snow: Phaser.GameObjects.TileSprite;
  private readonly bulbs: Phaser.GameObjects.Rectangle[] = [];

  constructor({ add }: Phaser.Scene, card: Card) {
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
        ...this.bulbs,
      ],
      0,
    );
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

const HORIZON = 52; // px below the centre: the signs stand just in front of it
const PLACES_Y = 88; // px below it the places' tops are
const CORNER = [
  [1, 1],
  [5, 12],
  [-1, 9],
  [7, 13],
  [1, -1],
]; // px each place's picture starts in from its 72 px of road
const DARK = 0x50628c; // a place not open yet
const ICED = 0x9fdcff; // one played on Frost
const STACKS: [number, number][] = [
  [-20, 14],
  [-8, 20],
]; // the factory's chimneys, px from its sign's middle and from PLACES_Y
const PUFFS = 4;
const CLIMB = 26; // px a puff of smoke rises
const FLIGHT = 16000; // ms Santa's sleigh takes across the sky
const PAUSE = 9000; // ms before it comes again

/** The painted sky, its northern lights, returned to move, and the snowy land from `horizon` px below `card`'s centre, under
 * everything on it. */
export function outdoors({ add }: Phaser.Scene, card: Card, horizon: number) {
  const aurora = add
    .tileSprite(-EDGE, horizon - 170, 2 * EDGE, 120, "aurora")
    .setOrigin(0)
    .setBlendMode(ADD);
  const far = add.image(-EDGE, horizon - 526, "title-far").setOrigin(0);
  const land = add.image(-EDGE, horizon - 14, "room-land").setOrigin(0);
  card.addAt([far, aurora, land], 0);
  return aurora;
}

/** The northern lights drift and breathe. */
export function waver(aurora: Phaser.GameObjects.TileSprite, now: number) {
  aurora.setTilePosition(Math.round(now / 80), 0).setAlpha(0.4 + 0.15 * Math.sin(now / 1900));
}

/** The road to Santa, under everything on `card`: the sky with the northern lights and Santa's sleigh, the snowy land, each
 * night's place under its sign at `xs`, dark until its night is open, and the chosen one lit. */
export class Road {
  readonly places: Phaser.GameObjects.Image[]; // read by tests
  private readonly aurora: Phaser.GameObjects.TileSprite;
  private readonly light: Phaser.GameObjects.Image;
  private readonly smoke: Phaser.GameObjects.Image[];
  private readonly snow: Snowfall;
  private readonly scene: Phaser.Scene;
  private readonly xs: number[];
  private readonly open: boolean[];

  constructor(scene: Phaser.Scene, card: Card, xs: number[], open: boolean[]) {
    const { add } = scene;
    this.scene = scene;
    this.xs = xs;
    this.open = open;
    const sleigh = add.image(-EDGE, HORIZON - 100, "title-sleigh").setScale(0.5);
    scene.tweens.add({
      targets: sleigh,
      x: EDGE,
      y: { value: HORIZON - 125, ease: "Sine.easeInOut" },
      duration: FLIGHT,
      repeat: -1,
      repeatDelay: PAUSE,
    });
    this.light = add
      .image(0, PLACES_Y + 48, "pool")
      .setBlendMode(ADD)
      .setTint(0xff9a30)
      .setScale(1.1, 0.8);
    this.places = xs.map((x, k) =>
      add
        .image(x - 36 + CORNER[k][0], PLACES_Y + CORNER[k][1], `room-place-${k}`)
        .setOrigin(0)
        .setTint(open[k] ? 0xffffff : DARK),
    );
    this.smoke = open[3] ? Array.from({ length: PUFFS * STACKS.length }, () => add.image(0, 0, "smoke")) : [];
    const painted = [sleigh, this.light, ...this.places, ...this.smoke];
    card.addAt(painted, 0);
    this.aurora = outdoors(scene, card, HORIZON);
    this.snow = new Snowfall(scene, card, painted.length + 3); // over the land, under the signs and lines
  }

  /** Each open night's place iced over while it is played on Frost. */
  frosted(frost: boolean[]) {
    this.places.forEach((place, k) => {
      if (this.open[k]) place.setTint(frost[k] ? ICED : 0xffffff);
    });
  }

  /** Night k's place hops and is lit. */
  choose(k: number) {
    this.light.setX(this.xs[k]);
    const place = this.places[k];
    const y = PLACES_Y + CORNER[k][1];
    this.scene.tweens.killTweensOf(place);
    this.scene.tweens.add({
      targets: place,
      y: { from: y - 4, to: y },
      duration: 260,
      ease: "Bounce.easeOut",
    });
  }

  draw(now: number) {
    waver(this.aurora, now);
    this.light.setAlpha(0.42 + 0.06 * Math.sin(now / 260));
    this.smoke.forEach((puff, i) => {
      const [x, y] = STACKS[i % STACKS.length];
      const rise = (now / 2600 + i / this.smoke.length) % 1;
      puff
        .setPosition(
          Math.round(this.xs[3] + x + rise * 8 + Math.sin(now / 500 + i) * 2),
          Math.round(PLACES_Y + y - rise * CLIMB),
        )
        .setAlpha(0.9 * (1 - rise))
        .setScale(1 + rise);
    });
    this.snow.draw(now);
  }
}
