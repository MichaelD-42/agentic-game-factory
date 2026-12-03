import { DELIVERIES } from "./chimneys";
import type { Night } from "./night";

const EIGHTH = 240; // sequencer ticks

export type Mood = "quiet" | "calm" | "late" | "boss";
export type Note = { note: string | number; at: number; duration: number; velocity?: number };
type Piece = { bpm: number; bar: number; chords: string[]; melody: string }; // bar: its length in eighths

/** What the night sounds like now. */
export function mood(n: Pick<Night, "won" | "asleep" | "general" | "chimney">): Mood {
  if (n.won || n.asleep) return "quiet";
  if (n.general.state !== "asleep") return "boss";
  return n.chimney.delivered === DELIVERIES - 1 ? "late" : "calm";
}

// A waltz of its own, with two carols varied in it (both public domain): bars 9 to 16 Silent Night
// (Gruber, 1818), bars 25 to 32 We Wish You a Merry Christmas (traditional). Notes are "name:eighths".
export const NIGHT: Piece = {
  bpm: 104,
  bar: 6,
  chords: "C Am F G C Am Dm G C C C C G G C C F C F C Dm Am F G C F D G E Am G C".split(" "),
  melody: `E5:2 G5:2 C6:2 | B5:1 C6:1 A5:4 | F5:2 A5:2 C6:2 | B5:4 G5:2
    | E5:2 G5:2 C6:2 | E6:3 D6:1 C6:2 | D6:2 A5:2 F5:2 | G5:4 D5:2
    | G5:3 A5:1 G5:2 | E5:4 G5:1 E5:1 | G5:3 A5:1 G5:2 | E5:4 G5:2
    | D6:4 D6:1 C6:1 | B5:4 A5:1 B5:1 | C6:4 C6:1 B5:1 | G5:6
    | A5:4 C6:2 | G5:4 E5:2 | A5:2 C6:2 F6:2 | E6:4 C6:2
    | D6:3 C6:1 A5:2 | C6:3 B5:1 A5:2 | F5:2 A5:2 C6:2 | B5:4 G5:2
    | C6:2 C6:1 D6:1 C6:1 B5:1 | A5:2 A5:1 B5:1 A5:2 | D6:2 D6:1 E6:1 D6:1 C6:1 | B5:2 G5:1 A5:1 G5:2
    | E6:2 E6:1 F6:1 E6:1 D6:1 | C6:2 A5:2 G5:1 G5:1 | A5:2 D6:2 B5:2 | C6:6`,
};

// The General's march: God Rest Ye Merry, Gentlemen (traditional) in bars 1 to 4, varied in 5 to 8,
// then an answer of its own.
export const GENERAL: Piece = {
  bpm: 152,
  bar: 8,
  chords: "Am F Dm E Am F Dm E Dm C F G Am F Dm E".split(" "),
  melody: `A5:2 E6:2 E6:2 D6:2 | C6:2 B5:2 A5:2 G5:2 | A5:2 B5:2 C6:2 D6:2 | E6:6 A5:2
    | A5:1 A5:1 E6:2 E6:1 F6:1 D6:2 | C6:1 D6:1 B5:2 A5:2 G5:2 | A5:2 B5:2 C6:2 D6:2 | E6:6 E6:2
    | F6:2 D6:2 E6:2 F6:2 | G6:2 E6:2 C6:2 D6:2 | C6:2 A5:2 B5:2 C6:2 | D6:4 C6:2 D6:2
    | E6:4 F6:2 E6:2 | C6:2 A5:2 F5:4 | A5:2 D6:2 F6:2 D6:2 | E6:4 G#5:2 B5:2`,
};

// Bass, then two upper notes (MIDI).
const CHORDS: Record<string, [number, number, number]> = {
  C: [48, 64, 67],
  Dm: [38, 62, 65],
  D: [38, 62, 66],
  E: [40, 59, 64],
  F: [41, 60, 65],
  G: [43, 59, 62],
  Am: [45, 60, 64],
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

// prettier-ignore
export const WALTZ: Figure = [[0, 0, 0, 90], [2, 1, 0, 60], [2, 2, 0, 60], [4, 1, 0, 60], [4, 2, 0, 60]];
// prettier-ignore
export const SPARKLE: Figure = [[0, 1, 24, 110], [1, 2, 24, 85], [2, 1, 36, 100], [3, 2, 24, 85], [4, 1, 24, 95], [5, 2, 24, 85]];
// prettier-ignore
export const SLEIGH: Figure = [[0, "sleigh", 0, 125], [2, "sleigh", 0, 90], [4, "sleigh", 0, 90]];
// prettier-ignore
export const MARCH: Figure = [[0, 0, 0, 110], [1, 0, 0, 60], [2, 1, 0, 80], [2, 2, 0, 80], [3, 0, 0, 60], [4, 0, 0, 100], [5, 0, 0, 60], [6, 1, 0, 80], [6, 2, 0, 80], [7, 0, 0, 60]];
// prettier-ignore
export const DRUMS: Figure = [[0, "drum", 0, 120], [3, "drum", 0, 70], [4, "drum", 0, 110], [6, "drum", 0, 80], [7, "drum", 0, 60]];
// Under tension: a heartbeat, and the bass note repeated.
// prettier-ignore
export const HEART: Figure = [[0, "drum", 0, 120], [1, "drum", 0, 80], [3, "drum", 0, 110], [4, "drum", 0, 70]];
// prettier-ignore
export const DRONE: Figure = [[1, 0, 0, 90], [2, 0, 0, 90], [3, 0, 0, 100], [4, 0, 0, 90], [5, 0, 0, 90]];
