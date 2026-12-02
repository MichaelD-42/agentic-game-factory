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
];
