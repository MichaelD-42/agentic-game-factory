import type Phaser from "phaser";

const AT = [-70, 37] as const; // px from the title's centre: its shelf, left of the Start button
const FULL = [1, 300, 900]; // crumbs kept from which the next fuller jar shows
const HOP = 4; // px it hops as crumbs go in or out

/** The cookie jar on the hut's wall, fuller the more crumbs are kept. */
export class Jar {
  readonly image: Phaser.GameObjects.Image; // read by tests
  private crumbs = -1;

  constructor(scene: Phaser.Scene, yard: Phaser.GameObjects.Container) {
    this.image = scene.add.image(...AT, "jar-0").setOrigin(0.5, 1);
    yard.add(this.image);
  }

  show(crumbs: number) {
    if (crumbs === this.crumbs) return;
    this.crumbs = crumbs;
    this.image.setTexture(`jar-${FULL.filter((n) => crumbs >= n).length}`);
    const { tweens } = this.image.scene;
    tweens.killTweensOf(this.image);
    this.image.setPosition(...AT);
    tweens.add({
      targets: this.image,
      y: AT[1] - HOP,
      duration: 90,
      yoyo: true,
      repeat: 1,
      ease: "Quad.easeOut",
    });
  }
}
