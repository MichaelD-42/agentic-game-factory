// The instruments' samples: fetched as a place needs them, dropped when it is left, and played one note at a time.
import type { Who } from "./players";

const FILES = import.meta.glob<string>("../assets/band/*.mp3", {
  eager: true,
  query: "?url",
  import: "default",
});

type Sample = { note: number | string; buffer: AudioBuffer };
const shelf = new Map<string, Sample[]>();
const coming = new Set<string>();
/** What the effects strike: always there. */
const KEPT: ReadonlySet<string> = new Set<Who>([
  "glock",
  "chime",
  "harp",
  "kantele",
  "tubular",
  "trumpet",
  "timp",
  "perc",
]);

const STEPS = ["C", "Db", "D", "Eb", "E", "F", "Gb", "G", "Ab", "A", "Bb", "B"];
const numbered = (name: string) => STEPS.indexOf(name.slice(0, -1)) + 12 * (Number(name.at(-1)) + 1);

async function fetchAll(context: BaseAudioContext, who: string) {
  const mine = Object.entries(FILES).flatMap(([path, url]) => {
    const name = new RegExp(`/${who}-(\\w+)\\.mp3$`).exec(path)?.[1];
    return name ? [{ note: who === "perc" ? name : numbered(name), url }] : [];
  });
  const decode = async (url: string) => context.decodeAudioData(await (await fetch(url)).arrayBuffer());
  return Promise.all(
    mine.map(async ({ note, url }): Promise<Sample> => ({ note, buffer: await decode(url) })),
  );
}

/** Whether every one of these instruments is in; fetches what is missing. One that fails to load stays silent, so the
 * rest of the band plays on. */
export function ready(context: BaseAudioContext, instruments: Iterable<string>) {
  let all = true;
  for (const who of instruments) {
    if (shelf.has(who)) continue;
    all = false;
    if (coming.has(who)) continue;
    coming.add(who);
    void fetchAll(context, who)
      .catch((reason: unknown) => {
        console.error(`Silent Night: no samples for ${who}`, reason);
        return [];
      })
      .then((samples) => {
        coming.delete(who);
        shelf.set(who, samples);
      });
  }
  return all;
}

/** Drops every instrument but these and the effects': decoded, all of them would take well over 100 MB. */
export function keepOnly(instruments: ReadonlySet<string>) {
  for (const who of shelf.keys()) if (!instruments.has(who) && !KEPT.has(who)) shelf.delete(who);
}

/** Fetches what the effects need. */
export const readyEffects = (context: BaseAudioContext) => ready(context, KEPT);

/** `long`: s held before it rings out for `ring` s; `swell`: s it takes to speak; `dull`: a low-pass in Hz for a soft note. */
type Touch = { volume: number; long?: number; swell?: number; ring?: number; dull?: number };

/** The sample nearest to the note, moved to it. */
export function sample(
  to: AudioNode,
  who: string,
  note: number | string,
  at: number,
  { volume, long = 0.2, swell = 0, ring = 1.6, dull }: Touch,
) {
  const samples = shelf.get(who);
  const away = (s: Sample) =>
    typeof note === "string" ? Number(s.note !== note) : Math.abs(Number(s.note) - note);
  if (!samples?.length) return;
  const pick = samples.reduce((best, s) => (away(s) < away(best) ? s : best));
  const { context } = to;
  const source = context.createBufferSource();
  source.buffer = pick.buffer;
  if (typeof note === "number") source.playbackRate.value = 2 ** ((note - Number(pick.note)) / 12);
  const touch = context.createGain();
  const rise = Math.min(swell, long * 0.6);
  const end = at + long;
  touch.gain.setValueAtTime(rise > 0 ? 0 : volume, at);
  if (rise > 0) touch.gain.linearRampToValueAtTime(volume, at + rise);
  touch.gain.setTargetAtTime(0, end, ring / 3);
  if (dull === undefined) source.connect(touch);
  else {
    const soft = context.createBiquadFilter(); // softer notes are duller, as on the real instrument
    soft.frequency.value = Math.min(dull, context.sampleRate / 2); // the most a filter takes, or it logs a warning
    source.connect(soft).connect(touch);
  }
  touch.connect(to);
  source.start(at);
  source.stop(end + ring * 1.7);
}
