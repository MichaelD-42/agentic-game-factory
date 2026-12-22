// Each place's band: who leads its tunes and what lies under them, eight bars a section, another arrangement each verse.
import type { Who } from "./players";
import type { Role } from "./roles";

/** `lead`: who plays the tune, moved by semitones; `counter`: a second melody of eight bars against it. */
export type Section = {
  lead: readonly (Who | readonly [who: Who, up: number])[];
  under: readonly Role[];
  harp?: "figure" | "arpeggio";
  counter?: readonly [who: Who, melody: string];
};
/** The verses follow each other and start over; `press`: what danger adds; `level`: how loud, 1 if not said. */
export type Band = {
  verses: readonly (readonly Section[])[];
  press?: readonly Role[];
  level?: number;
};

/** The woods: harp and strings, a horn far off. */
export const WOODS: Band = {
  verses: [
    [
      { lead: ["kantele"], under: ["cellos"], harp: "figure" },
      { lead: ["flute"], under: ["pad", "cellos", "chime"], harp: "arpeggio" },
      {
        lead: ["violins"],
        under: ["cellos", "pizz"],
        harp: "figure",
        counter: ["horn", "A3:6 | G3:6 | A3:6 | C4:6 | D4:6 | C4:6 | A3:2 C4:4 | B3:2 D4:4"],
      },
      {
        lead: ["kantele", ["flute", -12]],
        under: ["pizz", "pad"],
        harp: "figure",
        counter: ["horn", "E4:6 | C4:6 | A3:6 | B3:6 | G#3:6 | A3:6 | B3:6 | C4:6"],
      },
    ],
    [
      { lead: ["clarinet"], under: ["pad"], harp: "arpeggio" },
      { lead: ["violins", "flute"], under: ["cellos", "pizz", "horn"], harp: "figure" },
    ],
    [
      { lead: [["clarinet", -12], "kantele"], under: ["pizz", "strum"] },
      { lead: ["violins"], under: ["halo", "cellos"], harp: "arpeggio" },
      { lead: ["flute"], under: ["strum", "pizz", "horn"] },
      { lead: ["violins", ["horn", -12]], under: ["pad", "cellos", "chime"], harp: "figure" },
    ],
    [
      { lead: [["chime", 12]], under: ["halo"], harp: "arpeggio" },
      { lead: ["flute", "violins"], under: ["pad", "cellos", "horn"], harp: "figure" },
    ],
  ],
};

/** The hut and the title: the woods' tunes by the fire, a few players only. */
export const HOME: Band = {
  verses: [
    [
      { lead: ["harp"], under: ["pad"] },
      { lead: ["flute"], under: ["chime"], harp: "arpeggio" },
      { lead: ["harp"], under: ["pad", "cellos"] },
      { lead: [["clarinet", -12], "harp"], under: ["pad"], harp: "figure" },
    ],
    [
      { lead: ["clarinet"], under: ["pad"], harp: "arpeggio" },
      { lead: ["harp", "flute"], under: ["cellos", "chime"] },
    ],
    [
      { lead: ["kantele"], under: ["pizz"] },
      { lead: [["chime", 0]], under: ["pad"], harp: "arpeggio" },
      { lead: [["clarinet", -12]], under: ["strum", "pizz"] },
      { lead: ["kantele", ["flute", -12]], under: ["pad"], harp: "figure" },
    ],
  ],
};

/** The village: a street band of recorder, plucked fiddles, bassoon and tambourine. */
export const VILLAGE: Band = {
  level: 1.15,
  verses: [
    [
      { lead: ["recorder"], under: ["bassoon", "strum", "tamb"] },
      { lead: ["violins"], under: ["bassoon", "pizz", "pad", "tamb"] },
      { lead: ["kantele", "recorder"], under: ["pizz", "strum", "tap", "horn"], harp: "figure" },
    ],
    [
      { lead: ["clarinet"], under: ["bassoon", "strum"] },
      { lead: ["violins", "recorder"], under: ["cellos", "pizz", "tamb", "horn"] },
      { lead: ["violins", ["horn", -12]], under: ["pad", "bassoon", "tamb"], harp: "figure" },
    ],
    [
      { lead: ["kantele"], under: ["tap"], harp: "figure" },
      { lead: ["recorder", ["clarinet", -12]], under: ["bassoon", "strum", "tap"] },
      { lead: ["violins"], under: ["pad", "pizz", "tamb", "horn"], harp: "figure" },
    ],
    [
      { lead: ["violins"], under: ["organ"] },
      { lead: ["recorder"], under: ["bassoon", "strum", "tamb"] },
      { lead: ["violins", "recorder"], under: ["organ", "cellos", "tubular", "tamb"] },
    ],
  ],
};

/** The enchanted forest: clarinet, harp and hand chimes among old trees, a horn from behind them. */
export const FOREST: Band = {
  verses: [
    [
      { lead: ["clarinet"], under: ["pizz", "chime"], harp: "arpeggio" },
      { lead: ["flute", ["clarinet", -12]], under: ["halo", "cellos"], harp: "figure" },
      { lead: ["violins"], under: ["cellos", "bassoon", "chime"], harp: "arpeggio" },
    ],
    [
      { lead: [["horn", -12]], under: ["halo"], harp: "arpeggio" },
      { lead: ["violins", "flute"], under: ["cellos", "pizz", "chime"], harp: "figure" },
    ],
    [
      { lead: ["kantele"], under: ["bassoon", "strum"] },
      { lead: ["violins", ["horn", -12]], under: ["pad", "cellos"], harp: "figure" },
      { lead: ["chime"], under: ["halo"], harp: "arpeggio" },
    ],
    [
      { lead: [["chime", 12]], under: ["pad"], harp: "arpeggio" },
      { lead: ["clarinet", "violins"], under: ["cellos", "bassoon", "horn"], harp: "figure" },
    ],
  ],
  level: 1.14,
};

/** The lake: flute and clarinet over high strings and hand chimes, the ice ringing. */
export const LAKE: Band = {
  verses: [
    [
      { lead: ["flute"], under: ["halo", "chime"], harp: "arpeggio" },
      { lead: ["clarinet"], under: ["pad", "cellos"], harp: "arpeggio" },
      { lead: ["violins"], under: ["halo", "cellos", "chime"], harp: "figure" },
    ],
    [
      { lead: ["chime"], under: ["halo"], harp: "arpeggio" },
      { lead: ["clarinet", "flute"], under: ["pad", "pizz"], harp: "figure" },
      { lead: ["violins"], under: ["cellos", "horn", "chime"], harp: "arpeggio" },
    ],
    [
      { lead: ["kantele"], under: ["halo", "pizz"] },
      { lead: ["violins", ["clarinet", -12]], under: ["cellos", "chime"], harp: "arpeggio" },
      { lead: ["flute"], under: ["strum", "pizz", "horn"] },
    ],
    [
      { lead: ["flute"], under: ["pad"], harp: "arpeggio" },
      { lead: ["harp"], under: ["halo", "chime"] },
      { lead: ["violins", "flute"], under: ["pad", "cellos", "horn"], harp: "figure" },
    ],
  ],
};

/** The Christmas market: a barrel organ among the booths, flute and recorder over it, spoons and a tambourine. */
export const MARKET: Band = {
  verses: [
    [
      { lead: ["organ"], under: ["pizz", "bassoon", "tamb"] },
      {
        lead: ["flute", ["clarinet", -12]],
        under: ["bassoon", "strum", "spoons"],
        harp: "figure",
        counter: ["horn", "D4:8 | E4:8 | D4:4 F4:4 | E4:8 | F4:8 | A4:8 | G4:4 E4:4 | F4:8"],
      },
      { lead: ["violins", "recorder"], under: ["cellos", "pizz", "chime", "tamb"], harp: "figure" },
    ],
    [
      { lead: ["recorder"], under: ["bassoon", "strum", "spoons"] },
      { lead: ["violins", ["horn", -12]], under: ["cellos", "organ", "tamb"], harp: "figure" },
    ],
    [
      { lead: ["chime"], under: ["pad", "pizz"], harp: "arpeggio" },
      { lead: ["clarinet", "violins"], under: ["bassoon", "cellos", "horn", "spoons"], harp: "figure" },
      { lead: ["organ", "flute"], under: ["bassoon", "strum", "tubular", "tamb"], harp: "figure" },
    ],
    [
      { lead: ["organ", "clarinet"], under: ["pizz", "cellos", "tamb"] },
      { lead: ["violins", "flute"], under: ["cellos", "bassoon", "horn", "spoons"], harp: "figure" },
    ],
  ],
  level: 1.08,
};

/** The bakery: clarinet, bassoon and plucked strings round the oven, wooden spoons for a drum. */
export const BAKERY: Band = {
  verses: [
    [
      { lead: ["clarinet"], under: ["bassoon", "strum", "spoons"] },
      {
        lead: ["violins", "flute"],
        under: ["pizz", "spoons"],
        harp: "figure",
        counter: ["clarinet", "A4:8 | F4:4 A4:4 | F4:8 | C5:8 | A4:8 | F4:8 | G4:8 | A4:8"],
      },
      { lead: ["flute", ["clarinet", -12]], under: ["bassoon", "cellos", "strum", "spoons"], harp: "figure" },
    ],
    [
      { lead: [["clarinet", -12]], under: ["pad"], harp: "figure" },
      { lead: ["violins", ["horn", -12]], under: ["cellos", "pizz", "spoons"], harp: "figure" },
    ],
    [
      { lead: [["bassoon", -24], "kantele"], under: ["strum", "spoons"] },
      { lead: ["flute"], under: ["bassoon", "pad", "chime"], harp: "figure" },
      { lead: ["violins", "clarinet"], under: ["cellos", "bassoon", "horn", "spoons"], harp: "figure" },
    ],
    [
      { lead: ["flute"], under: ["halo", "pizz"], harp: "figure" },
      { lead: ["violins", ["clarinet", -12]], under: ["pad", "cellos", "chime", "spoons"], harp: "figure" },
    ],
  ],
};

/** The toy factory: a music box over bassoon, wood and springs. */
export const FACTORY: Band = {
  level: 1.15,
  verses: [
    [
      { lead: [["glock", 12]], under: ["bassoon", "ticks"] },
      { lead: ["clarinet"], under: ["bassoon", "strum", "ticks", "crank"] },
      { lead: [["glock", 12], "flute"], under: ["pizz", "strum", "ticks"], harp: "figure" },
    ],
    [
      {
        lead: [
          ["bassoon", -24],
          ["clarinet", 0],
        ],
        under: ["strum", "ticks"],
      },
      { lead: ["flute", ["glock", 12]], under: ["bassoon", "pizz", "ticks", "crank"], harp: "figure" },
    ],
    [
      { lead: ["kantele"], under: ["pizz", "ticks"] },
      { lead: ["violins"], under: ["bassoon", "strum", "crank", "tap"] },
      { lead: [["glock", 12], "violins"], under: ["bassoon", "pad", "ticks"], harp: "figure" },
    ],
    [
      { lead: [["glock", 12]], under: ["halo"], harp: "figure" },
      { lead: ["clarinet", "violins"], under: ["bassoon", "strum", "ticks", "crank"] },
    ],
  ],
};

/** The King's castle: organ and low bells in a hall of ice. */
export const CASTLE: Band = {
  level: 1.2,
  verses: [
    [
      { lead: ["organ"], under: ["cellos", "tubular"] },
      { lead: ["violins"], under: ["organ", "tubular"], harp: "arpeggio" },
      { lead: ["violins", ["horn", -12]], under: ["organ", "cellos", "timp"] },
      { lead: ["flute"], under: ["halo", "cellos", "chime"], harp: "arpeggio" },
    ],
    [
      { lead: ["chime"], under: ["halo"], harp: "arpeggio" },
      { lead: ["violins"], under: ["pizz", "tubular"], harp: "arpeggio" },
      { lead: ["violins", ["glock", 12]], under: ["organ", "cellos", "timp"] },
    ],
    [
      { lead: [["horn", -12]], under: ["cellos", "halo"] },
      { lead: [["clarinet", 0]], under: ["pizz", "chime"], harp: "arpeggio" },
      { lead: ["organ", "violins"], under: ["cellos", "trombone", "tubular", "timp"] },
      { lead: ["violins"], under: ["pad", "cellos"], harp: "figure" },
    ],
  ],
};
