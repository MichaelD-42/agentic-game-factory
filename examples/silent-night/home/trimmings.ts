import type Phaser from "phaser";
import { count } from "./nights";
import type { Stash } from "./perks";

const MUG = [-168, 9]; // px from the title's centre to the cocoa steaming on the mantel
const PUFFS = 4;
const RISE = 14; // px a puff climbs
const TREE: [number, number] = [-72, 104]; // the painted tree's foot, left of the elves
const ORNAMENTS: [number, number][] = [
  [0, 33],
  [-4, 23],
  [5, 20],
  [-7, 11],
  [6, 9],
  [-1, 4],
  [2, 15],
  [-9, 3],
  [9, 3],
]; // px from its foot: one per night won, the first at the top
const TREASURES: [number, number][] = [
  [-6, 22],
  [4, 31],
  [10, 12],
  [-11, 11],
  [0, 14],
  [-4, 4],
  [9, 3],
  [2, 24],
  [-9, 2],
]; // where each night's hidden ornament hangs, once found
const STOCKINGS = [-200, -188, -176, -136, -122]; // px from the centre along the mantel: one per freed elf
const MANTEL = 37;

/** The hut's festive trimmings: steam off the cocoa, a bauble on the tree for each night won, every hidden ornament found, a stocking per freed elf. */
export class Trimmings {
  readonly ornaments: Phaser.GameObjects.Image[]; // read by tests
  readonly treasures: Phaser.GameObjects.Image[]; // read by tests
  readonly stockings: Phaser.GameObjects.Image[]; // read by tests
  private readonly puffs: Phaser.GameObjects.Image[];

  constructor(scene: Phaser.Scene, yard: Phaser.GameObjects.Container, { won, hung }: Stash, freed: number) {
    const hang = (x: number, y: number, key: string) => scene.add.image(x, y, key);
    this.ornaments = ORNAMENTS.slice(0, count(won)).map(([x, y], k) =>
      hang(TREE[0] + x * 1.1, TREE[1] - y * 1.4, `ornament-${k}`),
    );
    this.treasures = TREASURES.flatMap(([x, y], k) =>
      hung & (1 << k) ? [hang(TREE[0] + x, TREE[1] - y, `treasure-${k}`)] : [],
    );
    this.stockings = STOCKINGS.slice(0, freed).map((x) => hang(x, MANTEL, "stocking"));
    this.puffs = Array.from({ length: PUFFS }, () => hang(MUG[0], MUG[1], "smoke"));
    yard.add([...this.ornaments, ...this.treasures, ...this.stockings, ...this.puffs]);
  }

  draw(time: number) {
    for (let i = 0; i < PUFFS; i++) {
      const rise = (time * 0.5 + i / PUFFS) % 1;
      this.puffs[i]
        .setPosition(Math.round(MUG[0] + Math.sin((time + i) * 2) * 2), Math.round(MUG[1] - rise * RISE))
        .setAlpha(1 - rise);
    }
  }
}
