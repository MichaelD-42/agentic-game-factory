import type { Ground } from "../home/nights";
import { General } from "./general";
import { Choirmaster } from "./choirmaster";
import { aimRow, marchRow, swarm, tray, type Aim } from "./waves";
import { choir } from "./carolers";
import { GrumpyFir } from "./grumpyfir";
import { FrostGrump } from "./frostgrump";
import { Carousel } from "./carousel";
import { Baker } from "./baker";
import { Yeti } from "./yeti";
import { Colonel } from "./colonel";
import { King } from "./king";
import { onIce } from "./ice";
import { onBelt } from "./belts";
import { pair } from "./throwers";
import {
  ALMOND,
  APPLE,
  BISCUIT,
  CHARGER,
  ENGINE,
  FIR,
  GINGER,
  GOOSE,
  ICER,
  JACK,
  JUMPER,
  ROLLER,
  SHOOTER,
  SMOKER,
  SNOWBALLER,
  SPRIG,
  DRUMMER,
  SLEEPYHEAD,
  type Horde,
} from "./horde";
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
  ground: Ground; // the woods, cottages along snowy lanes, an enchanted forest, a frozen lake, a Christmas market, a bakery's tiles, a snowy mountain, a toy factory's floor, or the ice castle's
  ice: (x: number, y: number) => boolean; // whether he slides at (x, y)
  belt: (x: number, y: number) => number; // px/s along x a conveyor belt carries what stands at (x, y)
  wound: boolean; // its soldiers are wind-up ones, who stop while their keys turn
  icy: number; // the share of its Humbugs that are Ice Humbugs
  own: readonly number[]; // the kinds some of its Humbugs are instead, from 1:00 on (own.ts)
  share: number; // how many of its Humbugs those are, tuned in balance.test.ts
  crew: readonly number[]; // which of the Sleepyhead and the Drummer come: a night brings only a few new faces (the person's call, 2026-12-22)
  visitors: readonly number[]; // who comes by that is no grump (arrivals.ts)
  pace: number; // the share of their speed its Humbugs walk at: slow ones give a new player time without emptying the view
  crowd: number; // percent of the spawn table's Humbugs from 1:00 on, tuned in balance.test.ts: more grumps, not tougher ones
  late: number; // percent of their grump points its grumps have from 2:00 on, tuned in balance.test.ts: a busy opening brings more cards
};

/** Night 1's nutcracker rows, which the factory sends as wind-up squads. */
const rows: Place["march"] = (n, soldiers) => {
  aimRow(n.aim, n.wichtel, n.rows++, n.wave, n.rand);
  marchRow(n.horde, n.wichtel, n.ring, n.aim, soldiers);
};

/** The castle's marches mix every earlier night's (rows, caroler groups, snowball pairs, wind-up squads) with Guard squads:
 * MARCHES[k] is march k's share. */
const MARCHES = [0.125, 0.125, 0.125, 0.125, 0.5];
const court: Place["march"] = (n, soldiers) => {
  let k = 0;
  for (let r = n.rand(); k < MARCHES.length - 1 && r >= MARCHES[k]; k++) r -= MARCHES[k];
  if (k === 1) return choir(n.horde, n.wichtel, n.ring, n.rand);
  if (k === 2) return pair(n.horde, n.wichtel, n.ring, n.rand, n.wave);
  n.horde.wound = k >= 3;
  n.horde.crowned = k === 4;
  rows(n, soldiers);
  n.horde.wound = n.horde.crowned = false;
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
    icy: 0,
    own: [JUMPER],
    share: 0.2,
    crew: [],
    visitors: [],
    pace: 0.7,
    crowd: 85,
    late: 120,
  },
  {
    boss: () => new Choirmaster(),
    march: (n) => choir(n.horde, n.wichtel, n.ring, n.rand),
    ground: "village",
    ice: () => false,
    belt: () => 0,
    wound: false,
    icy: 0,
    own: [CHARGER],
    share: 0.22,
    crew: [SLEEPYHEAD],
    visitors: [GOOSE],
    pace: 0.85,
    crowd: 100,
    late: 125,
  },
  {
    boss: () => new GrumpyFir(),
    march: (n, soldiers) => tray(n, soldiers, SPRIG),
    ground: "forest",
    ice: () => false,
    belt: () => 0,
    wound: false,
    icy: 0,
    own: [FIR],
    share: 0.2,
    crew: [SLEEPYHEAD],
    visitors: [],
    pace: 0.9,
    crowd: 110,
    late: 220,
  },
  {
    boss: () => new FrostGrump(),
    march: (n) => pair(n.horde, n.wichtel, n.ring, n.rand, n.wave),
    ground: "lake",
    ice: onIce,
    belt: () => 0,
    wound: false,
    icy: 0,
    own: [SNOWBALLER],
    share: 0.08,
    crew: [SLEEPYHEAD],
    visitors: [SMOKER],
    pace: 0.85,
    crowd: 120,
    late: 200,
  },
  {
    boss: () => new Carousel(),
    march: (n, soldiers) => swarm(n, soldiers, ALMOND),
    ground: "market",
    ice: () => false,
    belt: () => 0,
    wound: false,
    icy: 0,
    own: [APPLE],
    share: 0.15,
    crew: [SLEEPYHEAD],
    visitors: [],
    pace: 0.85,
    crowd: 135,
    late: 155,
  },
  {
    boss: () => new Baker(),
    march: (n, soldiers) => tray(n, soldiers, BISCUIT),
    ground: "bakery",
    ice: () => false,
    belt: () => 0,
    wound: false,
    icy: 0,
    own: [GINGER],
    share: 0.3,
    crew: [SLEEPYHEAD, DRUMMER],
    visitors: [],
    pace: 0.85,
    crowd: 110,
    late: 180,
  },
  {
    boss: () => new Yeti(),
    march: rows, // on skis (looks.ts)
    ground: "mountain",
    ice: () => false,
    belt: () => 0,
    wound: false,
    icy: 0,
    own: [ROLLER],
    share: 0.12,
    crew: [SLEEPYHEAD, DRUMMER],
    visitors: [GOOSE],
    pace: 0.8,
    crowd: 110,
    late: 160,
  },
  {
    boss: () => new Colonel(),
    march: rows,
    ground: "factory",
    ice: () => false,
    belt: onBelt,
    wound: true,
    icy: 0,
    own: [SHOOTER],
    share: 0.08,
    crew: [SLEEPYHEAD, DRUMMER],
    visitors: [ENGINE],
    pace: 0.7,
    crowd: 90,
    late: 140,
  },
  {
    boss: () => new King(),
    march: court,
    ground: "castle",
    ice: onIce,
    belt: () => 0,
    wound: false,
    icy: 0.4,
    own: [JUMPER, CHARGER, GINGER, SHOOTER, ICER],
    share: 0.08,
    crew: [SLEEPYHEAD, DRUMMER],
    visitors: [JACK, JACK, SMOKER, GOOSE, ENGINE],
    pace: 0.7,
    crowd: 75,
    late: 120,
  },
];
