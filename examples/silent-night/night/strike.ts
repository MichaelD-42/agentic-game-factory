// How an effect is played on the band's instruments: `effects.ts` says which.
import { sample } from "./samples";
import type { Out } from "./synth";

const FIVE = [0, 2, 4, 7, 9]; // semitones of the pentatonic scale: any two of its notes sound well together
const HIGHEST = 11; // steps up: two octaves over C6
/** The note `step` steps up from C6, in C major as every note here: `key` moves them with the music. */
export const scale = (step: number) => {
  const k = Math.min(step, HIGHEST);
  return 84 + 12 * Math.floor(k / 5) + FIVE[k % 5];
};
type Rung = { start?: number; step?: number; volume: number; ring?: number };
/** Struck one after another, a little louder each. */
export const ring = (
  o: Out,
  who: string,
  notes: number[],
  { start = 0, step = 0, volume, ring = 1.6 }: Rung,
) =>
  notes.forEach((note, i) =>
    sample(o.to, who, note + (o.key ?? 0), o.at + start + i * step, {
      volume: volume * (0.8 + (0.4 * i) / notes.length),
      ring,
    }),
  );
/** Struck without a pitch: wood, skin and small metal. */
export const knock = (o: Out, what: string, volume: number, start = 0, ring = 0.8) =>
  sample(o.to, "perc", what, o.at + start, { volume, ring });
/** `share` either way, so a sound heard hundreds of times a night varies. */
export const vary = (share: number) => 1 + (Math.random() * 2 - 1) * share;
export const one = <T>(of: readonly T[]) => of[Math.floor(Math.random() * of.length)];
