import { DELIVERIES } from "./chimneys";
import type { Night } from "./night";

const EIGHTH = 240; // sequencer ticks

export type Mood = "quiet" | "calm" | "late" | "boss";
export type Note = { note: string | number; at: number; duration: number; velocity?: number };
/** A melody as "name:eighths" notes, one chord a bar, and the harp's figure under it. */
export type Piece = {
  bpm: number;
  bar: number; // its length in eighths: 6 for a waltz, 8 for a march
  lead: "kantele" | "glock";
  figure: Figure;
  chords: string[];
  melody: string;
};

/** What the night sounds like now. */
export function mood(n: Pick<Night, "won" | "asleep" | "general" | "chimney">): Mood {
  if (n.won || n.asleep) return "quiet";
  if (n.general.state !== "asleep") return "boss";
  return n.chimney.delivered === DELIVERIES - 1 ? "late" : "calm";
}

// Bass, then two upper notes (MIDI).
const CHORDS: Record<string, [number, number, number]> = {
  C: [48, 64, 67],
  Dm: [38, 62, 65],
  D: [38, 62, 66],
  E: [40, 59, 64],
  F: [41, 60, 65],
  G: [43, 59, 62],
  Am: [45, 60, 64],
  Em: [40, 59, 67],
  Gm: [43, 58, 62],
  Bb: [46, 58, 65],
  A: [45, 61, 64],
};

/** "C5:2 -:1 | E5:3" as notes one after another; "-" rests, "|" only marks the bars. */
export function tune(melody: string) {
  const notes: Note[] = [];
  let at = 0;
  for (const token of melody.split(/[\s|]+/)) {
    const [note, eighths] = token.split(":");
    const duration = Number(eighths) * EIGHTH;
    if (note !== "-") notes.push({ note, at, duration });
    at += duration;
  }
  return notes;
}

/** The piece's length in ticks: a last note may ring past it, the loop must not wait for that. */
export const length = ({ chords, bar }: Piece) => chords.length * bar * EIGHTH;

/** One figure repeated under every bar: [eighth, chord note or drum, semitones up, velocity]. */
type Figure = [eighth: number, voice: 0 | 1 | 2 | string, up: number, velocity: number][];

export function accompany({ chords, bar }: Piece, figure: Figure) {
  return chords.flatMap((chord, b) =>
    figure.map(([eighth, voice, up, velocity]): Note => ({
      note: typeof voice === "string" ? voice : CHORDS[chord][voice] + up,
      at: (b * bar + eighth) * EIGHTH,
      duration: 2 * EIGHTH,
      velocity,
    })),
  );
}

// The harp's, one per piece.
// prettier-ignore
export const WALTZ: Figure = [[0, 0, 0, 90], [2, 1, 0, 60], [2, 2, 0, 60], [4, 1, 0, 60], [4, 2, 0, 60]];
// prettier-ignore
export const ARPEGGIO: Figure = [[0, 0, 0, 90], [1, 1, 0, 60], [2, 2, 0, 60], [3, 1, 12, 70], [4, 2, 0, 60], [5, 1, 0, 60]];
// prettier-ignore
export const STROLL: Figure = [[0, 0, 0, 95], [2, 1, 0, 60], [2, 2, 0, 60], [4, 0, 12, 75], [6, 1, 0, 60], [6, 2, 0, 60]];
// prettier-ignore
export const CLOCKWORK: Figure = [[0, 0, 0, 95], [1, 2, 0, 50], [2, 1, 0, 65], [3, 2, 0, 50], [4, 0, 12, 80], [5, 2, 0, 50], [6, 1, 0, 65], [7, 2, 0, 50]];
// prettier-ignore
export const TOLL: Figure = [[0, 0, 0, 115], [0, 0, 12, 80], [3, 0, 0, 60], [4, 1, 0, 65], [4, 2, 0, 65]];
// prettier-ignore
export const MARCH: Figure = [[0, 0, 0, 110], [1, 0, 0, 60], [2, 1, 0, 80], [2, 2, 0, 80], [3, 0, 0, 60], [4, 0, 0, 100], [5, 0, 0, 60], [6, 1, 0, 80], [6, 2, 0, 80], [7, 0, 0, 60]];

/** The layers a night adds, by its bar's length: the sleigh bells late, and under tension a heartbeat and the bass note repeated. */
// prettier-ignore
export const LAYERS: Record<number, { sleigh: Figure; heart: Figure; drone: Figure }> = {
  6: {
    sleigh: [[0, "sleigh", 0, 125], [2, "sleigh", 0, 90], [4, "sleigh", 0, 90]],
    heart: [[0, "drum", 0, 120], [1, "drum", 0, 80], [3, "drum", 0, 110], [4, "drum", 0, 70]],
    drone: [[1, 0, 0, 90], [2, 0, 0, 90], [3, 0, 0, 100], [4, 0, 0, 90], [5, 0, 0, 90]],
  },
  8: {
    sleigh: [[0, "sleigh", 0, 125], [2, "sleigh", 0, 90], [4, "sleigh", 0, 110], [6, "sleigh", 0, 90]],
    heart: [[0, "drum", 0, 120], [1, "drum", 0, 80], [4, "drum", 0, 110], [5, "drum", 0, 70]],
    drone: [[1, 0, 0, 90], [2, 0, 0, 90], [3, 0, 0, 90], [4, 0, 0, 100], [5, 0, 0, 90], [6, 0, 0, 90], [7, 0, 0, 90]],
  },
};
// prettier-ignore
export const SPARKLE: Figure = [[0, 1, 24, 110], [1, 2, 24, 85], [2, 1, 36, 100], [3, 2, 24, 85], [4, 1, 24, 95], [5, 2, 24, 85]];
// prettier-ignore
export const DRUMS: Figure = [[0, "drum", 0, 120], [3, "drum", 0, 70], [4, "drum", 0, 110], [6, "drum", 0, 80], [7, "drum", 0, 60]];
