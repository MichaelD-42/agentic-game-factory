import { General } from "./general";
import { Choirmaster } from "./choirmaster";
import { aimRow, marchRow, type Aim } from "./waves";
import { choir } from "./carolers";
import { FrostGrump } from "./frostgrump";
import { Colonel } from "./colonel";
import { onIce } from "./ice";
import { onBelt } from "./belts";
import { pair } from "./throwers";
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
  ground: "woods" | "village" | "lake" | "factory"; // the woods, cottages along snowy lanes, a frozen lake, or a toy factory's floor
  ice: (x: number, y: number) => boolean; // whether he slides at (x, y)
  belt: (x: number, y: number) => number; // px/s along x a conveyor belt carries what stands at (x, y)
  wound: boolean; // its soldiers are wind-up ones, who stop while their keys turn
};

/** Night 1's nutcracker rows, which the factory sends as wind-up squads. */
const rows: Place["march"] = (n, soldiers) => {
  aimRow(n.aim, n.wichtel, n.rows++, n.wave, n.rand);
  marchRow(n.horde, n.wichtel, n.ring, n.aim, soldiers);
};

/** Each night's place, 0 for night 1: a new night adds a row. */
export const PLACES: readonly Place[] = [
  {
    boss: () => new General(),
    march: rows,
    ground: "woods",
    ice: () => false,
    belt: () => 0,
    wound: false,
  },
  {
    boss: () => new Choirmaster(),
    march: (n) => choir(n.horde, n.wichtel, n.ring, n.rand),
    ground: "village",
    ice: () => false,
    belt: () => 0,
    wound: false,
  },
  {
    boss: () => new FrostGrump(),
    march: (n) => pair(n.horde, n.wichtel, n.ring, n.rand),
    ground: "lake",
    ice: onIce,
    belt: () => 0,
    wound: false,
  },
  {
    boss: () => new Colonel(),
    march: rows,
    ground: "factory",
    ice: () => false,
    belt: onBelt,
    wound: true,
  },
];
