// What the band plays under a tune: each role turns one bar's chord into notes.
import type { Who } from "./players";

/** One bar: `size` in eighths, `b` its number, the chord's three notes (0 to 11), and the voices led to them (MIDI).
 * `held`: how many bars the chord lasts from here, 0 where the bar before already holds it. */
export type Bar = {
  size: number;
  b: number;
  tones: readonly number[];
  low: number;
  mid: number;
  voices: readonly number[];
  inner: number;
  held: number;
  /** A note `at` eighths into the bar, `long` eighths, `hard` 0 to 1. */
  add: (who: Who, note: number | string, at: number, long: number, hard: number) => void;
};

/** The same notes every bar: who, what, when, how hard. */
const beat =
  (...hits: [note: string, at: number, hard: number][]) =>
  ({ size, add }: Bar) => {
    for (const [note, at, hard] of hits) if (at < size) add("perc", note, at, 2, hard);
  };
const beats = ({ size }: Bar) => (size === 6 ? [0, 2, 4] : [0, 4]);
const off = ({ size }: Bar) => (size === 6 ? [2, 4] : [2, 6]);
/** The low note an octave down, where the basses play. */
const deep = (low: number) => (low > 46 ? low - 12 : low);

export const ROLES = {
  pad: ({ voices, size, held, add }) => {
    if (held > 0) for (const v of voices) add("pad", v, 0, size * held, 0.6);
  },
  halo: ({ voices, size, held, add }) => {
    if (held > 0) for (const v of voices.slice(1)) add("pad", v + 12, 0, size * held, 0.5);
  }, // strings an octave higher: ice and starlight
  cellos: ({ low, mid, size, held, add }) => {
    if (held === 0) return;
    add("cellos", low, 0, size * held, 0.7);
    add("cellos", mid, 0, size * held, 0.5);
  },
  organ: ({ low, voices, size, held, add }) => {
    if (held === 0) return;
    for (const v of [low, ...voices]) add("organ", v, 0, size * held, 0.42);
  },
  trombone: ({ low, mid, size, add }) => {
    add("trombone", low, 0, size * 0.9, 0.7);
    add("trombone", mid, 0, size * 0.9, 0.5);
  },
  horn: ({ inner, size, add }) => add("horn", inner, 0, size, 0.45),
  tuba: ({ low, size, add }) => {
    add("tuba", deep(low), 0, 2.4, 0.75);
    if (size === 8) add("tuba", deep(low), 4, 2, 0.55);
  },
  pizz: (bar) => {
    for (const b of beats(bar))
      bar.add("pizz", b === 0 ? deep(bar.low) : bar.mid, b, 2, b === 0 ? 0.8 : 0.45);
  },
  bassoon: ({ low, mid, size, add }) => {
    add("bassoon", low, 0, 1, 0.8);
    add("bassoon", mid, size === 6 ? 3 : 4, 1, 0.6);
    if (size === 8) add("bassoon", low, 6, 1, 0.45);
  },
  strum: (bar) => {
    for (const b of off(bar)) for (const v of bar.voices) bar.add("vpizz", v, b, 1, 0.5);
  }, // violins plucked off the beat
  chime: ({ b, size, voices, add }) => {
    add("chime", voices[2] + 12, 0, 6, 0.55);
    if (b % 2 === 1) add("chime", voices[1] + 12, size - 2, 4, 0.35);
  },
  tubular: ({ b, tones, add }) => {
    if (b % 4 === 0) add("tubular", 60 + tones[0], 0, 10, 0.6);
  },
  ostinato: ({ low, size, voices, add }) => {
    for (let e = 0; e < size; e++)
      add("spic", e % 4 === 2 ? low + 7 : low, e, 1, e % 4 === 0 ? 0.8 : e % 2 === 0 ? 0.6 : 0.42);
    for (const e of [2, 6]) if (e < size) for (const v of voices.slice(0, 2)) add("vspic", v, e, 1, 0.45);
  },
  gallop: ({ low, mid, size, add }) => {
    for (let e = 0; e < size; e += 2) {
      add("spic", e % 4 === 0 ? low : mid, e, 1, 0.75);
      add("spic", mid, e + 1, 0.5, 0.4);
      add("spic", mid, e + 1.5, 0.5, 0.5);
    }
  },
  shiver: ({ voices, size, add }) => {
    for (let e = 0; e < size; e += 0.5)
      add("vspic", voices[(e * 2) % 3], e, 0.5, 0.32 + 0.16 * Math.sin((Math.PI * e) / size));
  }, // quick high bows, swelling in the bar
  run: ({ voices, size, add }) => {
    const steps = [0, 1, 2, 1];
    for (let e = 0; e < size; e++)
      add("harp", voices[steps[e % 4]] + (e > 3 ? 12 : 0), e, 4, e === 0 ? 0.55 : 0.4);
  },
  ticks: ({ size, add }) => {
    for (let e = 0; e < size; e += 2)
      add("perc", e % 4 === 0 ? "woodb" : "wood", e, 1, e % 4 === 0 ? 0.4 : 0.3);
  },
  crank: ({ b, size, add }) => {
    if (b % 4 === 3) add("perc", "ratchet", size - 2, 2, 0.4);
  }, // the toys' springs
  timp: ({ b, low, size, add }) => {
    const drum = low > 50 ? low - 12 : low;
    add("timp", drum, 0, 4, b % 4 === 0 ? 0.95 : 0.7);
    if (b % 4 === 3) [5, 6, 7].forEach((e, k) => e < size && add("timp", drum, e, 1, 0.45 + 0.15 * k));
  },
  gong: ({ b, add }) => {
    if (b % 8 === 0) add("perc", "gong", 0, 12, 0.6);
  },
  tamb: beat(
    ["tamb", 0, 0.32],
    ["tambs", 2, 0.24],
    ["tamb", 4, 0.36],
    ["tambs", 6, 0.24],
    ["tambs", 7, 0.18],
  ),
  spoons: beat(
    ["tap", 0, 0.4],
    ["wood", 2, 0.24],
    ["wood", 3, 0.18],
    ["triangle", 4, 0.16],
    ["wood", 6, 0.26],
  ),
  stamp: beat(["drum", 0, 1], ["snareb", 2, 0.3], ["drum", 4, 0.9], ["tamb", 4, 0.4], ["snareb", 6, 0.35]),
  tap: beat(["tap", 0, 0.5], ["tap", 3, 0.3], ["tap", 4, 0.4]),
  bells: beat(["sleigh", 0, 0.6], ["sleighb", 2, 0.38], ["sleigh", 4, 0.38], ["sleighb", 6, 0.38]),
  snare: beat(
    ["snare", 0, 0.8],
    ["snareb", 2, 0.4],
    ["snare", 3, 0.35],
    ["snareb", 4, 0.7],
    ["snareb", 5, 0.3],
    ["snare", 6, 0.5],
    ["snareb", 7, 0.45],
    ["drum", 0, 0.9],
  ),
  heart: (bar) => {
    (bar.size === 6 ? [0, 1, 3, 4] : [0, 1, 4, 5]).forEach((e, k) =>
      bar.add("perc", "drum", e, 2, k % 2 === 0 ? 0.85 : 0.5),
    );
  },
  pulse: ({ low, size, add }) => {
    for (let e = 0; e < size; e++) add("spic", low, e, 1, e % 2 === 0 ? 0.6 : 0.4);
  },
  sparkle: ({ b, voices, add }) => {
    [0, 1, 2, 1, 2, 1].forEach((v, e) => add("glock", voices[v] + 12, e, 3, e === 0 ? 0.6 : 0.4));
    if (b % 8 === 7) add("perc", "triangle", 0, 6, 0.35);
  },
} satisfies Record<string, (bar: Bar) => void>;
export type Role = keyof typeof ROLES;
