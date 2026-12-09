import { General } from "./general";
import { Choirmaster } from "./choirmaster";
import { aimRow, marchRow, type Aim } from "./waves";
import { choir } from "./carolers";
import type { Horde } from "./horde";
import type { Random } from "./random";
import type { Wichtel } from "./walk";

/** The part of a night a march reads and moves on; `Night` fits it, without places.ts importing night.ts back. */
type Marching = {
  horde: Horde;
  wichtel: Wichtel;
  ring: number;
  aim: Aim;
  rows: number;
  wave: number;
  rand: Random;
};

/** What sets one night apart: its boss, what its spawn table's marches send, and its ground. */
export type Place = {
  boss: () => General;
  march: (n: Marching, soldiers: number) => void;
  village: boolean; // cottages along snowy lanes, not the woods
};

/** Each night's place, 0 for night 1: a new night adds a row. */
export const PLACES: readonly Place[] = [
  {
    boss: () => new General(),
    march: (n, soldiers) => {
      aimRow(n.aim, n.wichtel, n.rows++, n.wave, n.rand);
      marchRow(n.horde, n.wichtel, n.ring, n.aim, soldiers);
    },
    village: false,
  },
  {
    boss: () => new Choirmaster(),
    march: (n) => choir(n.horde, n.wichtel, n.ring, n.rand),
    village: true,
  },
];
