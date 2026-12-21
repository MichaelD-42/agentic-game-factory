import Phaser from "phaser";
import { play } from "../night/sound";

const PEEK = [296, 210, 303]; // px along the title's scene a grump peeks over the snow beside the firs
const RIDGE = 206; // px down it, hidden
const PEEKS = 46; // px up from there it shows its scowl
const SHY = 4200; // ms between two peeks
const HEAD: [number, number, number, number] = [0, 0, 38, 44]; // px of the crowd's back row: its first grump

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
    y: { from: 107, to: 97 },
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
  const grump = scene.add
    .image(PEEK[0], RIDGE, "title-crowd-back")
    .setOrigin(0)
    .setCrop(...HEAD);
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
