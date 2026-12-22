// Each boss's band, as `bands.ts` has each place's.
import type { Band } from "./bands";
import type { Role } from "./roles";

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

/** The Grumpy Fir: bassoon and horn creak, the low brass sways. */
export const FIR: Band = {
  verses: [
    [
      {
        lead: [
          ["bassoon", -24],
          ["horn", -12],
        ],
        under: ["pizz", "tuba", "timp", "cellos"],
      },
      { lead: ["violins", ["clarinet", -12]], under: ["ostinato", "tuba", "timp", "tubular"] },
    ],
    [
      { lead: ["violins", ["trombone", -24]], under: ["shiver", "tuba", "timp"] },
      { lead: ["violins", ["horn", -12], "flute"], under: ["ostinato", "trombone", "timp", "gong"] },
    ],
  ],
  press: HUNT,
  level: 1.12,
};

/** The Grumpy Carousel: its own organ, wheezing, with the low brass stamping the waltz. */
export const CAROUSEL: Band = {
  verses: [
    [
      { lead: ["organ", "violins"], under: ["cellos", "tuba", "timp", "tamb"] },
      { lead: ["organ", "flute", ["horn", -12]], under: ["ostinato", "tuba", "timp", "tubular"] },
    ],
    [
      { lead: ["violins", ["horn", -12]], under: ["ostinato", "trombone", "tuba", "timp"] },
      {
        lead: ["organ", "violins", ["trumpet", -12]],
        under: ["ostinato", "tuba", "timp", "tubular", "gong"],
      },
    ],
  ],
  press: HUNT,
  level: 1.12,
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

/** The Grumpy Baker: bassoon, trombone and tuba, stamping. */
export const BAKER: Band = {
  level: 1.15,
  verses: [
    [
      {
        lead: [
          ["bassoon", -24],
          ["trombone", -24],
          ["clarinet", 0],
        ],
        under: ["pizz", "tuba", "stamp", "strum"],
      },
      { lead: ["violins", ["horn", -12]], under: ["ostinato", "tuba", "timp", "stamp"] },
    ],
    [
      {
        lead: [
          ["clarinet", -12],
          ["trumpet", -12],
        ],
        under: ["bassoon", "tuba", "stamp", "strum"],
      },
      { lead: ["violins", ["horn", -12], ["trombone", -24]], under: ["ostinato", "tuba", "stamp"] },
    ],
  ],
  press: HUNT,
};

/** The Grumpy Yeti: trombone and tuba stomp through the snow, a horn howls over them. */
export const YETI: Band = {
  verses: [
    [
      { lead: ["violins", ["trombone", -24]], under: ["ostinato", "tuba", "timp", "stamp"] },
      { lead: ["violins", ["horn", -12], "flute"], under: ["shiver", "cellos", "tuba", "timp", "gong"] },
    ],
    [
      { lead: [["trumpet", -12], "vspic"], under: ["gallop", "trombone", "tuba", "stamp"] },
      { lead: ["violins", ["horn", -12]], under: ["ostinato", "tuba", "timp", "tubular", "gong"] },
    ],
  ],
  press: HUNT,
  level: 1.06,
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
