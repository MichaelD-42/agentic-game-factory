import Phaser from "phaser";
import { nth } from "./nights";
import { type Card, EDGE } from "./rooms";
import type { Route } from "./route";
import { Snowfall } from "./snowfall";
import { trail } from "./trail";

const ADD = Phaser.BlendModes.ADD;
const CORNER = [
  [1, 1],
  [5, 12],
  [-1, -1],
  [-1, 9],
  [2, 3],
  [3, 6],
  [2, 3],
  [7, 13],
  [1, -1],
]; // px each place's picture starts in from its 72 px of road
const BIG = [
  [-52, 3],
  [-47, 19],
  [-55, 0],
  [-54, 15],
  [-51, 5],
  [-49, 10],
  [-51, 5],
  [-43, 20],
  [-52, 0],
]; // the lying map's bigger ones, from their place's middle
const DARK = 0x50628c; // a place not open yet
export const ICED = 0x9fdcff; // one played on Frost
const FACTORY = nth("factory");
const STACKS: [number, number][] = [
  [-20, 14],
  [-8, 20],
]; // the factory's chimneys, px from its place's middle and top
const PUFFS = 4;
const CLIMB = 26; // px a puff of smoke rises
const FLIGHT = 16000; // ms Santa's sleigh takes across the sky
const PAUSE = 9000; // ms before it comes again

/** The painted sky, its northern lights, returned to move, and the snowy land from `horizon` px below `card`'s centre, under
 * everything on it; the land under everything on `road` instead, where the road moves. */
export function outdoors({ add }: Phaser.Scene, card: Card, horizon: number, road?: Card) {
  const aurora = add
    .tileSprite(-EDGE, horizon - 170, 2 * EDGE, 120, "aurora")
    .setOrigin(0)
    .setBlendMode(ADD);
  const far = add.image(-EDGE, horizon - 526, "title-far").setOrigin(0);
  const land = add.image(-EDGE, horizon - 14, "room-land").setOrigin(0);
  card.addAt([far, aurora], 0);
  if (road) road.addAt(land, 0);
  else card.addAt(land, 2);
  return aurora;
}

/** The northern lights drift and breathe. */
export function waver(aurora: Phaser.GameObjects.TileSprite, now: number) {
  aurora.setTilePosition(Math.round(now / 80), 0).setAlpha(0.4 + 0.15 * Math.sin(now / 1900));
}

/** The road to Santa, under everything on `card`: the sky with the northern lights and Santa's sleigh, the snowy land, each
 * night's place where `way` has it, dark until its night is open, and the chosen one lit. */
export class Road {
  readonly track: Phaser.GameObjects.Container; // all that moves when the road scrolls
  readonly places: Phaser.GameObjects.Image[]; // read by tests
  private readonly aurora: Phaser.GameObjects.TileSprite;
  private readonly light: Phaser.GameObjects.Image;
  private readonly smoke: Phaser.GameObjects.Image[];
  private readonly snow: Snowfall;
  private readonly scene: Phaser.Scene;
  private readonly way: Route;
  private readonly open: boolean[];
  private readonly corner: number[][]; // px each place's picture starts in from its place's middle and top
  private readonly by: number; // how many times its 72 px a place is

  constructor(scene: Phaser.Scene, card: Card, way: Route, open: boolean[]) {
    const { add } = scene;
    this.scene = scene;
    this.way = way;
    const { horizon, size, big } = way;
    this.by = big ? 1.5 : size;
    this.corner = big ? BIG : CORNER.map(([x, y]) => [(x - 36) * size, y * size]);
    this.open = open;
    const sleigh = add.image(-EDGE, horizon - 100, "title-sleigh").setScale(0.5);
    scene.tweens.add({
      targets: sleigh,
      x: EDGE,
      y: { value: horizon - 125, ease: "Sine.easeInOut" },
      duration: FLIGHT,
      repeat: -1,
      repeatDelay: PAUSE,
    });
    this.light = add
      .image(0, 0, "pool")
      .setBlendMode(ADD)
      .setTint(0xff9a30)
      .setScale(1.1 * this.by, 0.8 * this.by);
    this.places = way.places.map(({ x, y }, k) =>
      add
        .image(x + this.corner[k][0], y + this.corner[k][1], `room-place-${big ? "big-" : ""}${k}`)
        .setScale(size)
        .setOrigin(0)
        .setTint(open[k] ? 0xffffff : DARK),
    );
    this.smoke = open[FACTORY]
      ? Array.from({ length: PUFFS * STACKS.length }, () => add.image(0, 0, "smoke"))
      : [];
    const far = [...this.places].sort((a, b) => a.y + a.displayHeight - b.y - b.displayHeight); // the nearer over the farther
    const painted = [sleigh, trail(scene, way, open), this.light, ...far, ...this.smoke];
    this.track = add.container(0, 0, painted);
    card.addAt(this.track, 0);
    this.aurora = outdoors(scene, card, horizon, this.track);
    this.snow = new Snowfall(scene, this.track, painted.length + 1); // over the land, under the signs
  }

  /** Each open night's place iced over while it is played on Frost. */
  frosted(frost: boolean[]) {
    this.places.forEach((place, k) => {
      if (this.open[k]) place.setTint(frost[k] ? ICED : 0xffffff);
    });
  }

  /** Night k's place hops and is lit. */
  choose(k: number) {
    const { places } = this.way;
    this.light.setPosition(places[k].x, places[k].y + 48 * this.by);
    const place = this.places[k];
    const y = places[k].y + this.corner[k][1];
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
    const { by } = this;
    const { places } = this.way;
    this.smoke.forEach((puff, i) => {
      const [x, y] = STACKS[i % STACKS.length];
      const rise = (now / 2600 + i / this.smoke.length) % 1;
      puff
        .setPosition(
          Math.round(places[FACTORY].x + (x + rise * 8) * by + Math.sin(now / 500 + i) * 2),
          Math.round(places[FACTORY].y + (y - rise * CLIMB) * by),
        )
        .setAlpha(0.9 * (1 - rise))
        .setScale(Math.floor(by) + rise);
    });
    this.snow.draw(now);
  }
}
