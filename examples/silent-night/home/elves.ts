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
    home: [-64, 102], // left of Eetu
    lines: ["Tähti is locked in the toy factory.", "My icicles bend to the grumps!"],
    gift: "icicle",
  },
];
