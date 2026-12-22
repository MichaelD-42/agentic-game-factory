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

/** Night 1, the woods: harp and strings, a horn far off. */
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

/** Night 2, the village: a street band of recorder, plucked fiddles, bassoon and tambourine. */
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

/** Night 3, the lake: flute and clarinet over high strings and hand chimes, the ice ringing. */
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

const HUNT: readonly Role[] = ["snare"]; // what danger adds to a march

/** The Grumpy General: horn and fiddles over short cellos, tuba and timpani. */
export const GENERAL: Band = {
  verses: [
    [
      { lead: [["horn", -12], "violins"], under: ["ostinato", "tuba", "timp", "cellos", "tubular"] },
      { lead: ["violins", "flute", ["horn", -12]], under: ["ostinato", "tuba", "timp", "pad", "tubular"] },
    ],
    [
      { lead: [["trumpet", -12], "vspic"], under: ["gallop", "tuba", "timp"] },
      { lead: ["violins", ["horn", -12]], under: ["ostinato", "trombone", "tuba", "timp"] },
    ],
  ],
  press: HUNT,
};

/** The Choirmaster: an organ that has lost its temper. */
export const CHOIRMASTER: Band = {
  verses: [
    [
      { lead: ["organ", "violins"], under: ["cellos", "timp", "tubular"] },
      { lead: ["recorder", ["horn", -12]], under: ["organ", "ostinato", "timp"] },
    ],
    [
      { lead: ["violins", ["trumpet", -12]], under: ["organ", "gallop", "timp"] },
      { lead: ["organ", ["horn", -12]], under: ["ostinato", "trombone", "timp", "tubular"] },
    ],
  ],
  press: HUNT,
};

/** The Frost Grump: shivering bows, chimes and a cold horn. */
export const FROST: Band = {
  verses: [
    [
      { lead: [["horn", -12]], under: ["shiver", "cellos", "timp", "chime"] },
      { lead: ["violins", ["clarinet", -12]], under: ["ostinato", "tuba", "timp", "chime"] },
    ],
    [
      { lead: ["flute", ["horn", -12]], under: ["shiver", "cellos", "trombone", "timp"] },
      { lead: ["violins", ["trombone", -24]], under: ["ostinato", "halo", "timp", "gong"] },
    ],
  ],
  press: HUNT,
};

/** The Clockwork Colonel: a music box wound too tight, with a toy trumpet. */
export const COLONEL: Band = {
  verses: [
    [
      { lead: ["glock", ["trumpet", -12]], under: ["bassoon", "ticks", "tuba", "crank"] },
      { lead: ["violins", "glock"], under: ["ostinato", "ticks", "timp", "crank"] },
    ],
    [
      { lead: [["clarinet", -12], "vspic"], under: ["gallop", "ticks", "tuba"] },
      { lead: ["violins", ["trumpet", -12], "glock"], under: ["ostinato", "bassoon", "timp", "crank"] },
    ],
  ],
  press: HUNT,
};

/** The Humbug King: everyone, the low brass first. */
export const KING: Band = {
  level: 1.35,
  verses: [
    [
      {
        lead: [
          ["horn", -12],
          ["violins", -12],
          ["trombone", -24],
        ],
        under: ["ostinato", "tuba", "timp", "gong"],
      },
      { lead: ["violins", ["horn", -12]], under: ["organ", "ostinato", "tuba", "timp", "tubular"] },
    ],
    [
      { lead: ["organ", "violins"], under: ["gallop", "trombone", "timp"] },
      { lead: ["violins", ["trumpet", -12]], under: ["organ", "gallop", "tuba", "timp", "tubular"] },
    ],
    [
      { lead: [["clarinet", 0], "vspic"], under: ["shiver", "cellos", "gong"] },
      {
        lead: ["violins", ["horn", -12], ["trumpet", -12]],
        under: ["ostinato", "trombone", "tuba", "timp", "tubular"],
      },
    ],
  ],
  press: HUNT,
};
