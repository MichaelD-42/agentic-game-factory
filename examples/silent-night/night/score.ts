import { DELIVERIES } from "./chimneys";
import type { Band } from "./bands";
import type { Night } from "./night";

export type Mood = "quiet" | "home" | "box" | "calm" | "late" | "boss";
/** A note, `at` and `duration` in eighths. */
export type Note = { note: number; at: number; duration: number };
/** A melody as "name:eighths" notes, and one chord a bar. */
export type Tune = { chords: string[]; melody: string };
/** A tune, its pace, the harp's figure under it, who plays it, and the second tune it takes turns with. */
export type Piece = Tune & {
  bpm: number;
  bar: number; // its length in eighths: 6 for a waltz, 8 for a march
  figure: Figure;
  band: Band;
  second?: Tune;
  key?: number; // semitones the effects' bells move, from C major, to sound in tune with it
};

/** What the night sounds like now. */
export function mood(n: Pick<Night, "won" | "asleep" | "general" | "chimney">): Mood {
  if (n.won || n.asleep) return "quiet";
  if (n.general.state !== "asleep") return "boss";
  return n.chimney.delivered === DELIVERIES - 1 ? "late" : "calm";
}

// The harp's hand: a bass, then two upper notes (MIDI).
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

const STEPS: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
/** "Bb4" as its MIDI number. */
function midi(name: string) {
  const [, letter, sign, octave] = /^([A-G])([#b]?)(\d)$/.exec(name)!;
  return STEPS[letter] + { "#": 1, b: -1, "": 0 }[sign]! + 12 * (Number(octave) + 1);
}

/** The three notes of "Gm", root first, 0 to 11. */
export function triad(chord: string) {
  const root = STEPS[chord[0]] + (chord[1] === "b" ? 11 : 12);
  return [root, root + (chord.endsWith("m") ? 3 : 4), root + 7].map((note) => note % 12);
}

/** "C5:2 -:1 | E5:3" as notes one after another; "-" rests, "|" only marks the bars. */
export function tune(melody: string) {
  const notes: Note[] = [];
  let at = 0;
  for (const token of melody.split(/[\s|]+/)) {
    const [note, eighths] = token.split(":");
    const duration = Number(eighths);
    if (note !== "-") notes.push({ note: midi(note), at, duration });
    at += duration;
  }
  return notes;
}

/** One figure repeated under every bar: [eighth, chord note, semitones up, velocity]. */
export type Figure = [eighth: number, voice: 0 | 1 | 2, up: number, velocity: number][];

export function accompany({ chords }: Tune, bar: number, figure: Figure) {
  return chords.flatMap((chord, b) =>
    figure.map(([eighth, voice, up, velocity]) => ({
      note: CHORDS[chord][voice] + up,
      at: b * bar + eighth,
      duration: 2,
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
