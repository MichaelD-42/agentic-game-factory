import Phaser from "phaser";
import { auraReach } from "./glitter";
import type { Night } from "./night";

const GLINTS = 12; // sparkles circling the Wichtel
const ORBIT = 1.5; // rad per second the aura turns
const MIDDLE = 8; // px above the feet: the Wichtel's middle, where the aura circles and the cane flies
const SPIN = 900; // degrees the cane turns per second

/** Draws the glitter aura and the candy cane: images made once, moved every frame. */
export class Shine {
  private readonly glints: Phaser.GameObjects.Image[] = [];
  private readonly cane: Phaser.GameObjects.Image;

  constructor(scene: Phaser.Scene) {
    for (let i = 0; i < GLINTS; i++) this.glints.push(scene.add.image(0, 0, "sparkle").setVisible(false));
    this.cane = scene.add.image(0, 0, "cane").setVisible(false);
  }

  /** (x, y) is where the Wichtel is drawn this frame, so the aura stays on him. */
  draw(n: Night, x: number, y: number, time: number, top: number) {
    const tier = n.tiers.aura;
    const reach = auraReach(tier);
    for (let i = 0; i < GLINTS; i++) {
      const glint = this.glints[i].setVisible(tier > 0);
      if (tier === 0) continue;
      const angle = time * ORBIT + (i * Math.PI * 2) / GLINTS;
      const gy = Math.round(y - MIDDLE + Math.sin(angle) * reach);
      glint.setPosition(Math.round(x + Math.cos(angle) * reach), gy).setDepth(gy + MIDDLE - top);
    }
    const flying = n.cane.out >= 0 && !n.asleep; // asleep, the night stops: no cane left hanging over him
    this.cane.setVisible(flying);
    if (!flying) return;
    // Drawn from where he is drawn, as the aura is, so the cane keeps step with him between simulation steps.
    const cy = Math.round(y + n.cane.y - n.wichtel.y);
    this.cane
      .setPosition(Math.round(x + n.cane.x - n.wichtel.x), cy - MIDDLE)
      .setAngle(Math.round((time * SPIN) / 90) * 90) // quarter turns, so the pixels stay square
      .setDepth(cy - top + 1);
  }
}
