import type Phaser from "phaser";
import { play } from "../night/sound";
import type { Ground } from "./nights";

/** What the win screen says of the pet that moves into the hut with a night that frees no elf. */
export const PETS: Partial<Record<Ground, string>> = {
  forest: "Four gifts, and an owl moves in!",
  market: "Four gifts, and a wooden horse moves in!",
  mountain: "Four gifts, and a baby yeti moves in!",
};

const STALL: [number, number] = [-81, 113]; // px from the title's centre to the wooden horse's rockers, under the tree
const ROCKS = [1, 0, 2, 0, 1, 0, 2, 0]; // forward, level, back
const ROCK = 130; // ms each
const PERCH: [number, number] = [-99, 18]; // px from the title's centre to the foot of its perch, on the wall between the fire and the tree
const TURN = [1, 2, 3, 0]; // its head all the way round: to its side, its back, its other side, its face
const STEP = 170; // ms each
const BLINK = 3100; // ms between two blinks

/** The enchanted forest's owl on its perch: it blinks now and then, and a tap turns its head all the way round. */
export function owl(scene: Phaser.Scene, yard: Phaser.GameObjects.Container) {
  const image = scene.add.image(...PERCH, "pet-owl-0").setOrigin(0.5, 1);
  yard.add(image);
  let turning = false;
  const look = (k: number) => image.setTexture(`pet-owl-${k === 3 ? 1 : k}`).setFlipX(k === 3);
  scene.time.addEvent({
    delay: BLINK,
    loop: true,
    callback: () => {
      if (turning) return;
      image.setTexture("pet-owl-blink");
      scene.time.delayedCall(130, () => !turning && look(0));
    },
  });
  image.setInteractive({ useHandCursor: true }).on("pointerdown", () => {
    if (turning) return;
    turning = true;
    play("pacify");
    TURN.forEach((k, n) =>
      scene.time.delayedCall(n * STEP, () => {
        look(k);
        turning = k !== 0;
      }),
    );
  });
  return image;
}

/** The Christmas market's wooden horse: a tap sets it rocking. */
export function woodenHorse(scene: Phaser.Scene, yard: Phaser.GameObjects.Container) {
  const image = scene.add.image(...STALL, "pet-horse-0").setOrigin(0.5, 1);
  yard.add(image);
  let rocking = false;
  image.setInteractive({ useHandCursor: true }).on("pointerdown", () => {
    if (rocking) return;
    rocking = true;
    play("pacify");
    ROCKS.forEach((k, n) =>
      scene.time.delayedCall(n * ROCK, () => {
        image.setTexture(`pet-horse-${k}`);
        rocking = n < ROCKS.length - 1;
      }),
    );
  });
  return image;
}

const RUG: [number, number] = [178, 113]; // px from the title's centre to where the baby yeti sits
const ROLL = [1, 2, 3, 0]; // head over heels, a quarter turn each
const OVER = 7; // px it rolls each quarter
const SLIPS = 4300; // ms between two times its hat slips over its eyes

/** The snowy mountain's baby yeti in a bobble hat too big for it: a tap rolls it over and back. */
export function babyYeti(scene: Phaser.Scene, yard: Phaser.GameObjects.Container) {
  const image = scene.add.image(...RUG, "pet-yeti-0").setOrigin(0.5, 1);
  yard.add(image);
  let rolling = false;
  let way = 1;
  scene.time.addEvent({
    delay: SLIPS,
    loop: true,
    callback: () => {
      if (rolling) return;
      image.setTexture("pet-yeti-peek");
      scene.time.delayedCall(900, () => !rolling && image.setTexture("pet-yeti-0"));
    },
  });
  image.setInteractive({ useHandCursor: true }).on("pointerdown", () => {
    if (rolling) return;
    rolling = true;
    play("pacify");
    ROLL.forEach((k, n) =>
      scene.time.delayedCall(n * STEP, () => {
        image
          .setTexture(`pet-yeti-${k}`)
          .setFlipX(way < 0 && k !== 0)
          .setX(image.x + OVER * way);
        rolling = k !== 0;
        if (!rolling) way = -way;
      }),
    );
  });
  return image;
}
