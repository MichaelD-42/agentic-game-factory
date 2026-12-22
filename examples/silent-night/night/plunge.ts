import type Phaser from "phaser";
import { HOLES, LEAP, OPEN, UNDER, WARN, type Cracks } from "./cracks";
import { MAX } from "./horde";
import type { Night } from "./night";
import { play } from "./sound";

const GROUND = -1e5 + 2; // on the ice, over the shadows
const STAGES = ["crack-0", "crack-1", "crack-2"];
const DROPS = ["splash-0", "splash-1", "splash-2"];
const DROP = 0.11; // s a splash's picture shows
const FADE = 0.8; // s a hole takes to freeze over
const DEEP = 13; // px of whoever is in the water that is under it
const BLUE = 0xb4dcff; // the colour of a grump just out of it
const HOP = 26; // px high he hops ashore

/** Shows `image` with its lowest `px` under water, its feet at `y`. */
function sink(image: Phaser.GameObjects.Image, y: number, px: number) {
  if (px === 0) return image.setCrop();
  return image.setCrop(0, 0, image.width, image.height - px).setY(y + px);
}

/** Where the Wichtel is of his dip: px he is under water, and px his hop ashore lifts him. */
export function dip({ bath }: Cracks): readonly [down: number, up: number] {
  if (bath === 0) return DRY;
  if (bath > LEAP) return SUNK[Math.floor((UNDER + LEAP - bath) * 8) % 2];
  return [0, Math.round(Math.sin((bath / LEAP) * Math.PI) * HOP)];
}
const DRY = [0, 0] as const;
const SUNK = [
  [DEEP, 0],
  [DEEP + 2, 0],
] as const; // he bobs

/** Puts the Wichtel in the water, or in the air on his way out of it. */
export function dunk(image: Phaser.GameObjects.Image, cracks: Cracks) {
  const [down, up] = dip(cracks);
  if (down > 0 || image.isCropped) sink(image, image.y, down);
  if (up > 0) image.setY(image.y - up);
}

/** Draws the lake's cracking ice, its holes, and whoever falls into one: the splash, a grump up to its middle in the water, then
 * blue and shivering. */
export class Plunge {
  private readonly holes: Phaser.GameObjects.Image[];
  private readonly drops: Phaser.GameObjects.Image[];
  private readonly dropped = new Float32Array(HOLES).fill(-1); // when each splash began
  private readonly was = new Uint8Array(MAX); // whose splash has shown
  private readonly heard = new Int8Array(HOLES).fill(-1); // the stage of each crack last heard
  private dunks = 0;

  constructor(scene: Phaser.Scene) {
    const pool = (key: string) =>
      Array.from({ length: HOLES }, () => scene.add.image(0, 0, key).setDepth(GROUND).setVisible(false));
    this.holes = pool("crack-0");
    this.drops = pool("splash-0").map((image) => image.setOrigin(0.5, 0.8));
  }

  draw(n: Night, images: readonly Phaser.GameObjects.Image[], time: number, top: number) {
    if (n.place.ground !== "lake") return;
    const { cracks: c, wichtel: w } = n;
    for (let k = 0; k < HOLES; k++) this.hole(c, k, w.x);
    for (let i = 0; i < MAX; i++) this.bather(n, i, images[i], time, top);
    if (c.dunks > this.dunks) this.splash(w.x, w.y, time, top, 0);
    this.dunks = c.dunks;
    for (let k = 0; k < HOLES; k++) {
      const s = Math.floor((time - this.dropped[k]) / DROP);
      this.drops[k].setVisible(this.dropped[k] >= 0 && s < DROPS.length);
      if (this.drops[k].visible) this.drops[k].setTexture(DROPS[s]);
    }
  }

  /** Crack or hole `k`: it widens in three stages, each heard, breaks, and fades as it freezes over. */
  private hole(c: Cracks, k: number, wx: number) {
    const age = c.age[k];
    const stage = age < WARN ? Math.floor((age / WARN) * STAGES.length) : c.open(k) ? STAGES.length : -1;
    this.holes[k].setVisible(stage >= 0);
    if (stage !== this.heard[k] && stage >= 0) play("crack", stage, c.x[k] - wx);
    this.heard[k] = stage;
    if (stage < 0) return;
    this.holes[k]
      .setTexture(STAGES[stage] ?? "hole-open")
      .setPosition(Math.round(c.x[k]), Math.round(c.y[k]))
      .setAlpha(Math.min(1, (WARN + OPEN - age) / FADE));
  }

  /** Grump `i`, if it fell in: under water to its middle until it is out of the hole, then it shivers. */
  private bather(n: Night, i: number, image: Phaser.GameObjects.Image, time: number, top: number) {
    const { cracks: c, horde } = n;
    if (!c.wet[i]) {
      if (this.was[i]) sink(image, 0, 0);
      this.was[i] = 0;
      return;
    }
    if (!this.was[i]) this.splash(horde.x[i], horde.y[i], time, top, horde.x[i] - n.wichtel.x);
    this.was[i] = 1;
    let under = false;
    for (let k = 0; k < HOLES; k++) under ||= c.open(k) && c.within(k, horde.x[i], horde.y[i]);
    sink(image, Math.round(horde.y[i]), under ? DEEP : 0).setTint(BLUE);
    if (!under) image.setX(image.x + (Math.floor(time * 24) % 2)); // it shivers
  }

  private splash(x: number, y: number, time: number, top: number, dx: number) {
    let k = 0;
    for (let j = 1; j < HOLES; j++) if (this.dropped[j] < this.dropped[k]) k = j;
    this.dropped[k] = time;
    this.drops[k].setPosition(Math.round(x), Math.round(y)).setDepth(y - top + 2);
    play("splash", 0, dx);
  }
}
