import type Phaser from "phaser";
import type { Juice } from "./juice";
import type { Night } from "./night";

const FLASH = 400; // ms the snow flashes white as the General smiles
const THROWN = 500; // ms into the win he lets the snow globe go
const FALL = 600; // ms it falls and bounces
const POP = 1400; // ms into the win it pops
const ASIDE = 36; // px beside him it lands
const HELD = 24; // px beside him he holds it out, clear of his smile
const HAND = 12; // px above his feet he holds it
const HOP = 12; // px the freed elf hops
const HOPS = 3;
const UP = 180; // ms a hop rises, and falls
const SMILE = 1800; // ms the win lasts with no elf to free
const LOOK = 500; // ms she stands free before the win card
const OVER = 1e5 - 6; // over the crowd round him, under the glitter

/** The win's short scene: a flash and a shake, then the General drops a snow globe that pops and lets `elf`, a sprite, out; returns its length in ms. */
export function finale(
  scene: Phaser.Scene,
  { horde, general, wichtel: w }: Night,
  juice: Juice,
  elf?: string,
) {
  const { width, height } = scene.scale;
  const flash = scene.add
    .rectangle(0, 0, width, height, 0xeef4f8, 0.7)
    .setOrigin(0)
    .setScrollFactor(0)
    .setDepth(1e5 - 2); // the HUD stays readable
  scene.tweens.add({ targets: flash, alpha: 0, duration: FLASH });
  juice.shake(0.2, 10);
  if (!elf) return SMILE;
  const x = horde.x[general.slot];
  const side = x < w.x ? -1 : 1; // clear of the Wichtel
  const gx = Math.round(x + side * ASIDE);
  const gy = Math.round(horde.y[general.slot]);
  const shadow = scene.add
    .image(gx, gy, "shadow")
    .setAlpha(0)
    .setDepth(-1e5 + 1);
  const globe = scene.add
    .image(Math.round(x + side * HELD), gy - HAND, "globe-elf")
    .setOrigin(0.5, 1)
    .setDepth(OVER)
    .setVisible(false);
  scene.tweens.add({
    targets: globe,
    x: gx,
    y: { value: gy, ease: "Bounce.easeOut" },
    delay: THROWN,
    duration: FALL,
    onStart: () => {
      globe.setVisible(true);
      shadow.setAlpha(0.6);
    },
  });
  scene.time.delayedCall(POP, () => {
    globe.destroy();
    juice.burst(gx, gy - 10, 40);
    const freed = scene.add.image(gx, gy, elf).setOrigin(0.5, 1).setDepth(OVER);
    scene.tweens.add({
      targets: freed,
      y: gy - HOP,
      duration: UP,
      ease: "Quad.easeOut",
      yoyo: true,
      repeat: HOPS - 1,
    });
  });
  return POP + HOPS * 2 * UP + LOOK;
}
