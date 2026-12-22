// Who sits in the band, where, and how loud.

/** Loudness, side (-1 to 1), share of the hall's echo, seconds to swell and to ring out, and how much earlier a slow
 * bow or breath must start to be on time; `low` to `high`: the notes (MIDI) its samples reach without sounding forced. */
type Player = {
  gain: number;
  pan: number;
  hall: number;
  swell: number;
  ring: number;
  early: number;
  low: number;
  high: number;
};

const seat = (
  [gain, pan, hall]: [gain: number, pan: number, hall: number],
  [low, high]: [low: number, high: number],
  ring: number,
  swell = 0,
  early = 0,
): Player => ({ gain, pan, hall, swell, ring, early, low, high });

// The gains were set by measuring each lead against what lies under it (LUFS, 2026-12-22): a lead is never the softer.
// prettier-ignore
export const PLAYERS = {
  flute: seat([0.88, -0.15, 0.4], [60, 91], 0.18, 0.04, 0.04),
  clarinet: seat([0.7, 0.15, 0.4], [50, 89], 0.18, 0.04, 0.03),
  recorder: seat([0.5, -0.2, 0.4], [68, 91], 0.15, 0.02, 0.02),
  violins: seat([0.7, -0.4, 0.45], [55, 91], 0.3, 0.07, 0.06),
  pad: seat([0.15, -0.3, 0.6], [55, 91], 0.7, 0.35, 0.1), // the violins, held softly
  cellos: seat([0.24, 0.35, 0.45], [34, 67], 0.5, 0.18, 0.07),
  horn: seat([0.46, 0.2, 0.6], [41, 80], 0.3, 0.05, 0.04),
  trombone: seat([0.42, 0.3, 0.5], [38, 65], 0.25, 0.04, 0.03),
  trumpet: seat([0.4, 0.1, 0.5], [55, 84], 0.2),
  tuba: seat([0.27, 0.25, 0.4], [29, 48], 0.2, 0.03, 0.03),
  bassoon: seat([0.42, 0.25, 0.3], [36, 64], 0.2),
  organ: seat([0.3, 0, 0.6], [33, 90], 0.4, 0.03, 0.02),
  spic: seat([0.29, 0.3, 0.3], [33, 69], 0.25), // the cellos' short bows
  vspic: seat([0.36, -0.35, 0.35], [55, 91], 0.25),
  pizz: seat([0.32, 0.3, 0.35], [33, 67], 0.6), // and plucked
  vpizz: seat([0.3, -0.35, 0.35], [55, 82], 0.4),
  harp: seat([0.4, 0.15, 0.4], [33, 90], 1.2),
  kantele: seat([0.44, -0.1, 0.4], [66, 92], 1.2),
  glock: seat([0.13, 0.45, 0.5], [72, 108], 1.2),
  chime: seat([0.24, 0.4, 0.6], [58, 98], 1.5),
  tubular: seat([0.16, 0, 0.7], [48, 79], 2),
  timp: seat([0.45, 0.1, 0.45], [36, 62], 0.8),
  perc: seat([0.5, -0.2, 0.35], [0, 0], 0.8),
} satisfies Record<string, Player>;
export type Who = keyof typeof PLAYERS;

/** The instrument whose samples a player uses. */
export const samplesOf = (who: Who) => (who === "pad" ? "violins" : who);
