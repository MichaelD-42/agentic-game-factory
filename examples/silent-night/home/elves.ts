import type { Upgrade } from "../night/gifts";
import { NIGHTS, type Ground } from "./nights";

/** The elves the Humbug King holds, in the order the road frees them, each once her place is won. */
export const ELVES: {
  name: string;
  place: Ground;
  sprite: string;
  home: [number, number]; // where she stands in the hut's yard: px from the title's centre to her feet
  lines: [string, string];
  gift: Upgrade;
}[] = [
  {
    name: "Aino",
    place: "woods",
    sprite: "aino",
    home: [57, 101], // the five in a row right of the door, which stays free
    lines: ["The King took Eetu to the village.", "Hug them with snowballs, I'll make more!"],
    gift: "hug",
  },
  {
    name: "Eetu",
    place: "village",
    sprite: "eetu",
    home: [77, 104],
    lines: ["The King took Lumi to the frozen lake.", "Ring my bells, and grumps back off!"],
    gift: "bells",
  },
  {
    name: "Lumi",
    place: "lake",
    sprite: "lumi",
    home: [97, 101],
    lines: ["The King put Pipari in the bakery.", "My icicles bend to the grumps!"],
    gift: "icicle",
  },
  {
    name: "Pipari",
    place: "bakery",
    sprite: "pipari",
    home: [117, 104],
    lines: ["Tähti is locked in the toy factory.", "Flat as dough, with my rolling pin!"],
    gift: "pin",
  },
  {
    name: "Tähti",
    place: "factory",
    sprite: "tahti",
    home: [138, 101],
    lines: ["The King waits in his ice castle, with Santa.", "Wind-up soldiers, on our side now!"],
    gift: "toy",
  },
];

/** Whether `won`, a bit a night, holds the night at `place`. */
export const wonAt = (place: Ground, won: number) =>
  (won & (1 << NIGHTS.findIndex((night) => night.place === place))) !== 0;

/** How many elves the nights won have freed. */
export const freed = (won: number) => ELVES.filter(({ place }) => wonAt(place, won)).length;

const SANTA_AT: [number, number] = [-45, 104]; // px from the title's centre to his feet, between the tree and the door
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
