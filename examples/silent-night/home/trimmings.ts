import type Phaser from "phaser";
import type { Stash } from "./perks";

const CHIMNEY = [7, 68]; // px from the title's centre to the top of the hut's chimney
const PUFFS = 4;
const RISE = 18; // px a puff climbs
const TREE: [number, number] = [-66, 104]; // the Christmas tree's foot, left of the elves
const ORNAMENTS: [number, number][] = [
  [0, 33],
  [-4, 23],
  [5, 20],
  [-7, 11],
  [6, 9],
]; // px from its foot: one per night won, the first at the top
const STOCKINGS = [-10, -4, 5, 11]; // px from the hut's middle along its eaves: one per freed elf, clear of the door
const EAVES = 88;

/** The hut's festive trimmings: smoke from the chimney, a tree with an ornament for each night won, a stocking per freed elf. */
export class Trimmings {
  readonly ornaments: Phaser.GameObjects.Image[]; // read by tests
  readonly stockings: Phaser.GameObjects.Image[]; // read by tests
  private readonly puffs: Phaser.GameObjects.Image[];

  constructor(scene: Phaser.Scene, yard: Phaser.GameObjects.Container, { nights }: Stash, freed: number) {
    const hang = (x: number, y: number, key: string) => scene.add.image(x, y, key);
    yard.add(hang(...TREE, "fir-mid-edged").setOrigin(0.5, 1));
    this.ornaments = ORNAMENTS.slice(0, nights).map(([x, y], k) =>
      hang(TREE[0] + x * 0.8, TREE[1] - y * 0.82, `ornament-${k}`),
    );
    this.stockings = STOCKINGS.slice(0, freed).map((x) => hang(x, EAVES, "stocking"));
    this.puffs = Array.from({ length: PUFFS }, () => hang(CHIMNEY[0], CHIMNEY[1], "smoke"));
    yard.add([...this.ornaments, ...this.stockings, ...this.puffs]);
  }

  draw(time: number) {
    for (let i = 0; i < PUFFS; i++) {
      const rise = (time * 0.5 + i / PUFFS) % 1;
      this.puffs[i]
        .setPosition(
          Math.round(CHIMNEY[0] + Math.sin((time + i) * 2) * 2),
          Math.round(CHIMNEY[1] - rise * RISE),
        )
        .setAlpha(1 - rise);
    }
  }
}
