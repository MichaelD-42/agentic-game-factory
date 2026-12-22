import type Phaser from "phaser";
import { play } from "../night/sound";
import { ELVES, freed, visit, wonAt } from "./elves";
import { count } from "./nights";
import { babyYeti, owl, woodenHorse } from "./pets";

const GUESTS: [number, number][] = [
  [-212, 106],
  [-190, 110],
  [214, 105],
  [-151, 109],
  [236, 109],
  [-234, 109],
  [-168, 113],
  [-256, 106],
  [258, 106],
]; // px from the title's centre to each lodger's feet, beside the elves and by the fire: one more after every won night
const SIP = 1400; // ms between two sips
/** What each elf is busy with, px from her feet. */
const CHORES: { key: string; at: [number, number]; to: object }[] = [
  { key: "cookies", at: [-5, 6], to: { y: "-=3" } }, // Aino bakes, and tosses them
  { key: "gift", at: [-6, 5], to: { scaleX: 1.25, scaleY: 0.8 } }, // Eetu wraps a present
  { key: "yawn", at: [6, -20], to: { y: "-=10", alpha: 0 } }, // Lumi dozes
  { key: "pin", at: [-6, 5], to: { x: "+=6" } }, // Pipari rolls out dough
  { key: "toy", at: [11, 4], to: { y: "-=5", angle: 12 } }, // Tähti winds up a toy
];

/** Everyone at home in the hut: the freed elves at their chores, Santa once he is free, and a calmed grump more for each won
 * night, in a woolly hat with a mug. A tap makes any of them hop and giggle. The enchanted forest's owl sits on the wall, the
 * Christmas market's wooden horse and the snowy mountain's baby yeti on the floor. Returns the lodgers and the pets, read by tests. */
export function household(scene: Phaser.Scene, yard: Phaser.GameObjects.Container, won: number) {
  const heart = scene.add.image(0, 0, "heart").setAlpha(0);
  const lives = (x: number, y: number, key: string) => {
    const image = scene.add.image(x, y, key).setOrigin(0.5, 1);
    image.setInteractive({ useHandCursor: true }).on("pointerdown", () => tickle(scene, image, y, heart));
    yard.add(image);
    return image;
  };
  ELVES.slice(0, freed(won)).forEach(({ sprite, home: [x, y] }, k) => {
    lives(x, y, sprite);
    const { key, at, to } = CHORES[k];
    const chore = scene.add.image(x + at[0], y + at[1], key).setOrigin(0.5, 1);
    yard.add(chore);
    scene.tweens.add({ targets: chore, ...to, duration: 700 + k * 90, yoyo: k !== 2, repeat: -1 });
  });
  if (wonAt("castle", won)) visit(scene, yard);
  const lodgers = GUESTS.slice(0, count(won)).map(([x, y], k) => {
    const lodger = lives(x, y, `party-${k % 4}-0`);
    const mug = scene.add.image(x - 7, y - 4, "mug");
    yard.add(mug);
    scene.tweens.add({
      targets: mug,
      y: y - 8,
      duration: 300,
      yoyo: true,
      hold: 400,
      repeat: -1,
      repeatDelay: SIP + k * 370,
    });
    return lodger;
  });
  yard.add(heart);
  return {
    lodgers,
    owl: wonAt("forest", won) ? owl(scene, yard) : undefined,
    horse: wonAt("market", won) ? woodenHorse(scene, yard) : undefined,
    yeti: wonAt("mountain", won) ? babyYeti(scene, yard) : undefined,
  };
}

/** Whoever is tapped hops and giggles, and a heart goes up. */
function tickle(
  scene: Phaser.Scene,
  image: Phaser.GameObjects.Image,
  y: number,
  heart: Phaser.GameObjects.Image,
) {
  play("pacify");
  scene.tweens.killTweensOf([image, heart]);
  image.setY(y);
  scene.tweens.add({ targets: image, y: y - 7, duration: 130, yoyo: true, repeat: 1 });
  heart.setPosition(image.x, y - image.height - 4).setAlpha(1);
  scene.tweens.add({ targets: heart, y: heart.y - 16, alpha: 0, duration: 1000 });
}
