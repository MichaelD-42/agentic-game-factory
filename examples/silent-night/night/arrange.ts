// Turns a tune into the band's notes: who leads, how the phrase breathes, and what lies under it.
import type { Section } from "./bands";
import { PLAYERS, samplesOf, type Who } from "./players";
import { ROLES, type Bar, type Role } from "./roles";
import { accompany, ARPEGGIO, triad, tune, type Figure, type Tune } from "./score";

/** What plays when: the band always, the rest as the night asks (`night/music.ts`). */
export type Layer = "band" | "press" | "late" | "sparkle";
/** One note: `at` and `long` in eighths from the tune's start, `hard` 0 to 1; a drum's `note` is its name. */
export type Cue = { who: Who; note: number | string; at: number; long: number; hard: number; layer: Layer };

const SECTION = 8; // bars the lead keeps the tune

/** The note of the chord nearest to `to` between `lo` and `hi` that no other voice has. */
function nearest(tones: readonly number[], to: number, [lo, hi]: [number, number], taken: number[] = []) {
  let best = lo;
  let off = Infinity;
  for (let note = lo; note <= hi; note++)
    if (tones.includes(note % 12) && !taken.includes(note) && Math.abs(note - to) < off) {
      best = note;
      off = Math.abs(note - to);
    }
  return best;
}

/** Louder on the bar's first note, towards the middle of each four bars, and the higher it climbs. */
function weight(at: number, bar: number, note: number) {
  const arc = Math.sin((Math.PI * ((at / bar) % 4)) / 4);
  return (
    0.62 + (at % bar === 0 ? 0.12 : 0) + 0.12 * arc + Math.max(-0.08, Math.min(0.1, (note - 79) * 0.012))
  );
}

/** Gentle in the band, they step forward to lead. */
const SOLO: Partial<Record<Who, number>> = { chime: 1.5, glock: 1.45, organ: 1.35, harp: 1.15 };

/** Slow to speak: a short bow strikes their quick notes. */
const BOW: Partial<Record<Who, Who>> = { violins: "vspic", horn: "vspic" };

function lead({ melody }: Tune, bar: number, sections: readonly Section[], cues: Cue[]) {
  for (const { note, at, duration } of tune(melody)) {
    const force = weight(at, bar, note);
    for (const part of sectionAt(sections, Math.floor(at / bar)).lead) {
      const [who, up] = typeof part === "string" ? ([part, 0] as const) : part;
      const hard = force * (SOLO[who] ?? 1);
      const bow = duration <= 1 ? BOW[who] : undefined;
      const cue = { note: note + up, at, long: duration, layer: "band" } as const;
      if (bow) cues.push({ ...cue, who: bow, hard });
      cues.push({
        ...cue,
        who,
        long: duration * (PLAYERS[who].early > 0 ? 1.04 : 1),
        hard: bow ? hard * 0.6 : hard,
      });
    }
  }
}

/** The sections' own second melodies. */
function counters(bars: number, bar: number, sections: readonly Section[], cues: Cue[]) {
  for (let b = 0; b < bars; b += SECTION) {
    const { counter } = sectionAt(sections, b);
    if (!counter) continue;
    for (const { note, at, duration } of tune(counter[1]))
      cues.push({ who: counter[0], note, at: b * bar + at, long: duration, hard: 0.5, layer: "band" });
  }
}

const sectionAt = (sections: readonly Section[], bar: number) =>
  sections[Math.floor(bar / SECTION) % sections.length];

/** The chord of each bar, its voices moving as little as they can from the last. */
function* harmony(chords: readonly string[], size: number): Generator<Omit<Bar, "add">> {
  let voices = [67, 72, 76];
  let low = 52;
  let inner = 57;
  for (let b = 0; b < chords.length; b++) {
    const tones = triad(chords[b]);
    const taken: number[] = [];
    voices = voices.map((v) => {
      taken.push(nearest(tones, v, [60, 79], taken));
      return taken.at(-1)!;
    });
    low = nearest([tones[0]], low, [41, 55]);
    inner = nearest(tones, inner, [53, 65]);
    const again = b % 2 === 1 && chords[b] === chords[b - 1];
    const goes = b % 2 === 0 && chords[b] === chords[b + 1];
    yield {
      size,
      b,
      tones,
      low,
      inner,
      voices,
      mid: nearest(tones, low + 8, [low + 5, 64]),
      held: again ? 0 : goes ? 2 : 1,
    };
  }
}

/** What the night adds to every tune: a heartbeat under pressure, sleigh bells late, glitter as a reward. */
const EXTRA: Record<Exclude<Layer, "band">, readonly Role[]> = {
  press: ["heart", "pulse"],
  late: ["bells"],
  sparkle: ["sparkle"],
};

/** One time through a tune: `sections` share its bars, eight each. */
export function arrange(
  t: Tune,
  bar: number,
  figure: Figure,
  sections: readonly Section[],
  press: readonly Role[] = EXTRA.press,
): Cue[] {
  const cues: Cue[] = [];
  lead(t, bar, sections, cues);
  counters(t.chords.length, bar, sections, cues);
  for (const now of harmony(t.chords, bar)) {
    const under = (roles: readonly Role[], layer: Layer) => {
      const add: Bar["add"] = (who, note, at, long, hard) =>
        cues.push({ who, note, at: now.b * bar + at, long, hard, layer });
      for (const role of roles) ROLES[role]({ ...now, add });
    };
    under(sectionAt(sections, now.b).under, "band");
    under(press, "press");
    under(EXTRA.late, "late");
    under(EXTRA.sparkle, "sparkle");
  }
  const harp = (plays: Section["harp"], of: Figure) => {
    for (const { note, at, velocity } of accompany(t, bar, of))
      if (sectionAt(sections, Math.floor(at / bar)).harp === plays)
        cues.push({ who: "harp", note, at, long: 4, hard: velocity / 150, layer: "band" });
  };
  harp("figure", figure);
  harp("arpeggio", bar === 6 ? ARPEGGIO : figure);
  return cues.sort((a, b) => a.at - b.at);
}

/** The instruments whose samples these notes need. */
export const instruments = (cues: readonly Cue[]) => new Set(cues.map(({ who }) => samplesOf(who)));

/** The first bar line at or after `from` of a verse begun at `start`, its bars `bar` long. */
export const barLine = (start: number, bar: number, from: number) =>
  start + Math.max(0, Math.ceil((from - start) / bar)) * bar;
