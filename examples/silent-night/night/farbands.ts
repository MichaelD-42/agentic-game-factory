// The bands of the road's last three places, as `bands.ts` has the others.
import type { Band } from "./bands";

/** The snowy mountain: a horn that calls across the valley, zither and harp, high strings for the air. */
export const MOUNTAIN: Band = {
  verses: [
    [
      { lead: [["horn", -12], "kantele"], under: ["halo", "pizz"], harp: "arpeggio" },
      { lead: ["flute", ["clarinet", -12]], under: ["pad", "cellos", "chime"], harp: "figure" },
      {
        lead: ["violins"],
        under: ["cellos", "bassoon", "tamb"],
        harp: "figure",
        counter: ["horn", "F4:6 | D4:6 | C4:3 F4:3 | E4:6 | F4:6 | D4:3 F4:3 | G4:6 | E4:6"],
      },
    ],
    [
      { lead: ["violins"], under: ["cellos", "pizz", "chime"], harp: "arpeggio" },
      { lead: ["kantele"], under: ["bassoon", "strum", "tamb"] },
      { lead: ["violins", "flute", ["horn", -12]], under: ["cellos", "pad", "tubular"], harp: "figure" },
    ],
    [
      { lead: ["recorder"], under: ["halo", "strum"], harp: "arpeggio" },
      { lead: ["clarinet", "violins"], under: ["cellos", "bassoon", "chime", "tamb"], harp: "figure" },
      { lead: [["horn", -12], "flute"], under: ["halo", "cellos"], harp: "arpeggio" },
    ],
    [
      { lead: ["chime"], under: ["halo"], harp: "arpeggio" },
      { lead: ["violins", ["horn", -12]], under: ["cellos", "pizz", "tubular"], harp: "figure" },
      { lead: ["flute", "kantele"], under: ["bassoon", "strum", "horn", "tamb"], harp: "figure" },
    ],
  ],
  level: 1.06,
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
