import type { Upgrade } from "../night/gifts";

/** The elves the Humbug King holds, in the order won nights free them: the k-th once k nights are won. */
export const ELVES: {
  name: string;
  sprite: string;
  home: [number, number]; // where she stands in the hut's yard: px from the title's centre to her feet
  lines: [string, string];
  gift: Upgrade;
}[] = [
  {
    name: "Aino",
    sprite: "aino",
    home: [-30, 101], // clear of the door's frame
    lines: ["The King took Eetu to the village.", "Hug them with snowballs, I'll make more!"],
    gift: "hug",
  },
  {
    name: "Eetu",
    sprite: "eetu",
    home: [-47, 103], // beside Aino, in front of the fir: the door's frame stands right of her
    lines: ["The King took Lumi to the frozen lake.", "Ring my bells, and grumps back off!"],
    gift: "bells",
  },
  {
    name: "Lumi",
    sprite: "lumi",
    home: [34, 101], // right of the door's frame: left of Eetu the bubble hid her
    lines: ["Tähti is locked in the toy factory.", "My icicles bend to the grumps!"],
    gift: "icicle",
  },
  {
    name: "Tähti",
    sprite: "tahti",
    home: [48, 104], // a step in front of Lumi, so her tail tip stays left of the bubble at 58
    lines: ["The King waits in his ice castle, with Santa.", "Wind-up soldiers, on our side now!"],
    gift: "toy",
  },
];

const SANTA_AT: [number, number] = [-13, 104]; // px from the title's centre to his feet, between Aino and the door
const LAUGH = 450; // ms a frame of his laugh

/** Once the King smiles, Santa stands among the elves in the hut's yard and laughs. */
export function visit(scene: Phaser.Scene, yard: Phaser.GameObjects.Container) {
  const santa = scene.add.image(...SANTA_AT, "santa").setOrigin(0.5, 1);
  yard.add(santa);
  scene.time.addEvent({
    delay: LAUGH,
    loop: true,
    callback: () => santa.setTexture(santa.texture.key === "santa" ? "santa-laugh" : "santa"),
  });
}
