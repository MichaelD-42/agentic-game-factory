import Phaser from "phaser";
import { play } from "../night/sound";
import { FEET } from "./crowd";

const PEEK = [315, 229, 322]; // px along the title's scene a grump peeks over the snow beside the firs
const RIDGE = 250; // px down it its feet are, hidden
const PEEKS = 46; // px up from there it shows its scowl
const SHY = 4200; // ms between two peeks

/** A tap on the title's Wichtel: he hops, giggles, and hearts go up. */
export function greet(
  scene: Phaser.Scene,
  friends: Phaser.GameObjects.Container,
  wichtel: Phaser.GameObjects.Image,
) {
  play("pacify");
  scene.tweens.killTweensOf(wichtel);
  scene.tweens.add({
    targets: wichtel,
    y: { from: 87, to: 77 },
    duration: 160,
    ease: "Quad.easeOut",
    yoyo: true,
    repeat: 1,
  });
  for (const x of [150, 172, 196]) {
    const heart = scene.add.image(x, 130, "title-heart");
    friends.add(heart);
    const up = { targets: heart, y: 70 + (x % 20), alpha: 0, duration: 900 + x * 2, ease: "Sine.easeOut" };
    scene.tweens.add({ ...up, onComplete: () => heart.destroy() });
  }
}

/** Now and then a grump peeks over the snow between the firs, looks about and ducks again. */
export function peeker(scene: Phaser.Scene) {
  const grump = scene.add.image(PEEK[0], RIDGE, "title-crowd", 0).setOrigin(0.5, FEET);
  scene.tweens.add({
    targets: grump,
    y: RIDGE - PEEKS,
    duration: 450,
    ease: "Back.easeOut",
    hold: 1100,
    yoyo: true,
    delay: 1500,
    repeat: -1,
    repeatDelay: SHY,
    onRepeat: () => grump.setX(Phaser.Math.RND.pick(PEEK)),
  });
  return grump;
}
