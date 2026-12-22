// Every effect of the game: what each event sounds like, struck on the band's bells or made in code. `night/sound.ts` says when and where they play.
import { sample } from "./samples";
import { noise, speak, tone, type Out, type Syllable, type Voice } from "./synth";

const FIVE = [0, 2, 4, 7, 9]; // semitones of the pentatonic scale: any two of its notes sound well together
const HIGHEST = 11; // steps up: two octaves over C6
/** The note `step` steps up from C6, in C major as every note here: `key` moves them with the music. */
const scale = (step: number) => {
  const k = Math.min(step, HIGHEST);
  return 84 + 12 * Math.floor(k / 5) + FIVE[k % 5];
};
type Rung = { start?: number; step?: number; volume: number; ring?: number };
/** Struck one after another, a little louder each. */
const ring = (o: Out, who: string, notes: number[], { start = 0, step = 0, volume, ring = 1.6 }: Rung) =>
  notes.forEach((note, i) =>
    sample(o.to, who, note + (o.key ?? 0), o.at + start + i * step, {
      volume: volume * (0.8 + (0.4 * i) / notes.length),
      ring,
    }),
  );
/** Struck without a pitch: wood, skin and small metal. */
const knock = (o: Out, what: string, volume: number, start = 0, ring = 0.8) =>
  sample(o.to, "perc", what, o.at + start, { volume, ring });
/** `share` either way, so a sound heard hundreds of times a night varies. */
const vary = (share: number) => 1 + (Math.random() * 2 - 1) * share;
const one = <T>(of: readonly T[]) => of[Math.floor(Math.random() * of.length)];

// What a grump mutters, and how it giggles once it is calm.
const MUTTERS: Syllable[][] = [
  [
    ["m", 1, 0.8, 0.16],
    ["u", 1.1, 0.7, 0.2],
  ],
  [
    ["o", 0.9, 1.1, 0.1],
    ["m", 1, 0.8, 0.1],
    ["e", 1, 0.65, 0.18],
  ],
  [["u", 1, 0.6, 0.34]],
];
const GIGGLES: Syllable[][] = [
  [
    ["i", 1, 1.25, 0.06],
    ["i", 1.1, 1.35, 0.07],
  ],
  [
    ["e", 1, 1.2, 0.06],
    ["i", 1.2, 1.4, 0.06],
    ["i", 1.3, 1.1, 0.08],
  ],
  [["a", 1, 1.5, 0.1]],
];

/** How each night's boss speaks as he comes in: the General barks, the Choirmaster sings, the Frost Grump shivers, the
 * Colonel rattles like a toy, and the King laughs. */
const BOSSES: [Syllable[], Voice][] = [
  [
    [
      ["a", 1.1, 0.9, 0.13],
      ["a", 1.1, 0.9, 0.13, 0.08],
      ["o", 1.3, 0.8, 0.45],
    ],
    { pitch: 125, volume: 0.3 },
  ],
  [
    [
      ["a", 1, 1, 0.26, 0.01],
      ["a", 1.26, 1.26, 0.26, 0.01],
      ["a", 1.5, 1.5, 0.8],
    ],
    { pitch: 196, volume: 0.22, wobble: 0.035 },
  ],
  [
    [
      ["u", 1, 1.1, 0.4],
      ["o", 1.2, 0.7, 0.7],
    ],
    { pitch: 150, volume: 0.28, wobble: 0.09, rate: 13 },
  ],
  [
    [
      ["e", 1, 1, 0.09],
      ["a", 1.2, 1.2, 0.09],
      ["e", 1, 1, 0.09],
      ["a", 1.5, 1.5, 0.3],
    ],
    { pitch: 170, volume: 0.2, type: "square", size: 0.8 },
  ],
  [
    [
      ["o", 1.2, 1, 0.2, 0.07],
      ["o", 1.1, 0.9, 0.2, 0.07],
      ["o", 1, 0.6, 0.6],
    ],
    { pitch: 100, volume: 0.36, size: 1.1 },
  ],
];

// The last line of Silent Night (public domain): note, and when in sixteenths.
// prettier-ignore
const LAST_LINE = [[84, 0], [79, 2], [76, 4], [79, 6], [77, 9], [74, 10], [72, 12]];

// Loudness follows how much a moment matters: a mistake or the boss above a reward, the frequent pops lowest.
export const SFX = {
  throw: (o: Out) => noise(o, [900, 2200], { seconds: 0.09, volume: 0.11 * vary(0.2), q: 1.5 }), // a puff of air
  hit: (o: Out) => {
    for (let k = 0; k < 3; k++)
      noise(o, [2600 * vary(0.3), 1800], { start: k * 0.018, seconds: 0.035, volume: 0.06, q: 1.2 });
    tone(o, [240 * vary(0.1), 85], { seconds: 0.1, volume: 0.06 });
    noise(o, [420, 160], { seconds: 0.06, volume: 0.05, type: "lowpass" });
  }, // a cookie breaks, with some weight behind it
  pacify: (o: Out) => {
    noise(o, [1100, 260], { seconds: 0.16, volume: 0.09, type: "lowpass" });
    speak({ ...o, at: o.at + 0.07 }, one(GIGGLES), { pitch: 430 * vary(0.18), volume: 0.055, size: 0.75 });
  }, // poff, and it giggles
  grumble: (o: Out) =>
    speak(o, one(MUTTERS), { pitch: 165 * vary(0.2), volume: 0.06, size: 0.85, wobble: 0.04, rate: 18 }),
  crumb: (o: Out, step: number) => ring(o, "glock", [scale(step)], { volume: 0.024, ring: 0.8 }), // crumbs caught in a row climb
  chain: (o: Out, step: number) =>
    ring(
      o,
      "glock",
      [0, 2, 4, 5].map((k) => scale(k + step)),
      { step: 0.06, volume: 0.042 },
    ), // a chain of smiles: higher the longer it is
  levelUp: (o: Out) => {
    ring(o, "harp", [60, 64, 67, 72, 76, 79], { step: 0.045, volume: 0.05 });
    ring(o, "chime", [84, 88], { start: 0.27, step: 0.02, volume: 0.034 });
  }, // a harp runs up into chimes
  sled: (o: Out) => {
    noise(o, [500, 2000], { seconds: 0.9, volume: 0.1, q: 0.8 });
    for (let k = 0; k < 7; k++) knock(o, k % 2 ? "sleighb" : "sleigh", 0.05, k * 0.13);
  }, // off it whizzes, jingling
  bump: (o: Out) => {
    tone(o, [230, 70], { seconds: 0.22, volume: 0.07, type: "triangle" });
    noise(o, [900, 250], { seconds: 0.2, volume: 0.07, type: "lowpass" });
    knock(o, "tap", 0.09);
    ring(o, "glock", [98], { start: 0.03, volume: 0.02, ring: 0.25 });
  }, // a thud in the snow, and the mug clinks
  deliver: (o: Out) => {
    ring(o, "tubular", [76, 72], { step: 0.24, volume: 0.07 });
    noise(o, [500, 160], { start: 0.4, seconds: 0.14, volume: 0.1, type: "lowpass" });
    knock(o, "sleigh", 0.06, 0.45);
  }, // a doorbell, unlike the level-up's rising run, and the present lands
  boss: (o: Out, night: number) => {
    tone(o, [110, 80], { seconds: 0.7, volume: 0.05, type: "sawtooth" });
    noise(o, [400, 90], { seconds: 0.5, volume: 0.12, type: "lowpass" });
    ring(o, "timp", [45, 40], { step: 0.16, volume: 0.13 });
    knock(o, "gong", 0.1, 0, 2.5);
    const [said, voice] = BOSSES[night];
    speak({ ...o, at: o.at + 0.25 }, said, voice);
  },
  telegraph: (o: Out) => {
    ring(o, "trumpet", [76, 84], { step: 0.12, volume: 0.045, ring: 0.5 });
    ring(o, "glock", [88, 96], { step: 0.12, volume: 0.03, ring: 0.6 });
  }, // "!": step aside
  charge: (o: Out) => {
    tone(o, [160, 64], { seconds: 0.35, volume: 0.05, type: "sawtooth" });
    for (let k = 0; k < 4; k++) {
      noise(o, [700, 200], { start: k * 0.09, seconds: 0.07, volume: 0.1, type: "lowpass" });
      knock(o, "drum", 0.035, k * 0.09, 0.3);
    }
  }, // boots through the snow
  lit: (o: Out) => ring(o, "chime", [79, 88], { step: 0.12, volume: 0.038 }),
  gift: (o: Out) => {
    noise(o, [3200, 5200], { seconds: 0.12, volume: 0.03 });
    noise(o, [2600, 4200], { start: 0.09, seconds: 0.08, volume: 0.025 });
    ring(o, "kantele", [84, 91], { start: 0.04, step: 0.08, volume: 0.042 });
  }, // paper rustles
  yawn: (o: Out) =>
    speak(
      o,
      [
        ["a", 0.8, 1.2, 0.35, 0],
        ["o", 1.2, 0.6, 0.6],
      ],
      { pitch: 210, volume: 0.1 },
    ), // sleepy, on his last mug
  toll: (o: Out) => {
    for (const [note, seconds, volume] of [
      [65, 2.6, 0.03],
      [131, 2.6, 0.04],
      [262, 2.4, 0.04],
    ])
      tone(o, [note, note * 0.995], { seconds, volume });
    ring(o, "tubular", [48, 60], { volume: 0.17, ring: 3.5 });
    noise(o, [1800, 900], { seconds: 0.05, volume: 0.06 });
  }, // the great bell: one deep stroke
  icicle: (o: Out) => {
    noise(o, [5200, 3400], { seconds: 0.07, volume: 0.03 });
    ring(o, "glock", [100 + one([0, 3, 7])], { volume: 0.012, ring: 0.4 });
  },
  hiss: (o: Out) => {
    noise(o, [2400, 5200], { seconds: 1.4, volume: 0.09 });
    noise(o, [5200, 3000], { start: 0.5, seconds: 1.3, volume: 0.06 });
  }, // water on the sauna's hot stones
  ornament: (o: Out) => {
    knock(o, "tree", 0.06, 0, 2);
    ring(o, "chime", [79, 84, 86, 91], { step: 0.12, volume: 0.06 });
  }, // a hidden ornament for the hut's tree
  purr: (o: Out) =>
    speak(
      o,
      [
        ["m", 1, 1.1, 0.5],
        ["m", 1.1, 0.95, 0.7],
      ],
      { pitch: 95, volume: 0.16, size: 0.7, wobble: 0.35, rate: 24 },
    ), // the hut's cat
  party: (o: Out) => {
    GIGGLES.forEach((giggle, k) =>
      speak({ ...o, at: o.at + k * 0.11 }, giggle, { pitch: 400 + k * 70, volume: 0.06, size: 0.75 }),
    );
    ring(o, "kantele", [79, 79, 84], { step: 0.12, volume: 0.04 });
    for (let k = 0; k < 3; k++) knock(o, "tamb", 0.04, k * 0.12);
  }, // calmed grumps start to dance
  // the elves' helps
  reindeer: (o: Out) => {
    for (let k = 0; k < 3; k++) knock(o, k % 2 ? "sleighb" : "sleigh", 0.06, k * 0.09);
    ring(o, "glock", [91, 88, 91], { step: 0.06, volume: 0.012, ring: 0.6 });
  }, // its harness bells, as it stops by him
  hush: (o: Out) => ring(o, "chime", [88, 91, 88, 91], { step: 0.07, volume: 0.07 }),
  shield: (o: Out) => {
    for (const start of [0, 0.03, 0.09, 0.16])
      noise(o, [4800 * vary(0.2), 2600], { start, seconds: 0.05, volume: 0.12, q: 2 });
    knock(o, "triangle", 0.05, 0, 1.2);
  }, // ice cracks: high, where a lost mug is low
  cocoa: (o: Out) => ring(o, "chime", [72, 79, 84], { step: 0.1, volume: 0.06 }),
  choose: (o: Out) => knock(o, "wood", 0.03, 0, 0.2), // wood on wood
  take: (o: Out) => ring(o, "kantele", [79, 84], { step: 0.06, volume: 0.036 }),
  evolve: (o: Out) => {
    knock(o, "tree", 0.06, 0, 2);
    ring(o, "harp", [67, 72, 76, 79, 84, 88], { step: 0.05, volume: 0.05 });
    ring(o, "glock", [84, 88, 91, 96], { start: 0.32, step: 0.07, volume: 0.026 });
    ring(o, "tubular", [72], { start: 0.6, volume: 0.06 });
    ring(o, "chime", [88, 91], { start: 0.6, step: 0.02, volume: 0.036 });
  }, // the night's big payoff: a run up through three instruments, and a bell on top
  refuse: (o: Out) => {
    for (const start of [0, 0.09]) {
      tone(o, [300, 170], { start, seconds: 0.08, volume: 0.03, type: "triangle" });
      knock(o, "tap", 0.04, start, 0.15);
    }
  }, // two dull knocks
  door: (o: Out) => {
    knock(o, "woodb", 0.05, 0, 0.2);
    tone(o, [220, 110], { seconds: 0.08, volume: 0.1, type: "triangle" });
    for (let k = 0; k < 9; k++)
      noise(o, [520 + k * 45, 480 + k * 45], {
        start: 0.08 + k * (0.028 - k * 0.001),
        seconds: 0.03,
        volume: 0.07,
        q: 9,
      });
  }, // the latch, then old hinges creak
  win: (o: Out) => {
    for (const [note, at] of LAST_LINE) {
      ring(o, "chime", [note], { start: at * 0.17, volume: 0.045 });
      ring(o, "harp", [note - 12], { start: at * 0.17, volume: 0.036 });
    }
    ring(o, "harp", [48, 55], { start: 12 * 0.17, step: 0.05, volume: 0.04, ring: 2.5 });
    ring(o, "tubular", [60], { start: 12 * 0.17, volume: 0.03, ring: 2.5 });
  },
  sleep: (o: Out) =>
    speak({ ...o, at: o.at + 0.15 }, [["a", 1.5, 0.5, 1]], { pitch: 230, volume: 0.12, wobble: 0.02 }), // a yawn sliding down, after the last bump's hit
};
