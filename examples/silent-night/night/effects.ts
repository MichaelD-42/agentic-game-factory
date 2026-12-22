// Every effect of the game, as code: what each event sounds like. `night/sound.ts` says when and where they play.
import { chime, noise, speak, tone, type Out, type Syllable, type Voice } from "./synth";

const C5 = 523;
const D5 = 587;
const E5 = 659;
const F5 = 698;
const G5 = 784;
const C6 = 1047;
const E6 = 1319;
const G6 = 1568;

const FIVE = [0, 2, 4, 7, 9]; // semitones of the pentatonic scale: any two of its notes sound well together
const HIGHEST = 11; // steps up: two octaves over C6
/** The note `step` steps up from C6. */
const scale = (step: number) => {
  const k = Math.min(step, HIGHEST);
  return C6 * 2 ** (Math.floor(k / 5) + FIVE[k % 5] / 12);
};
const bells = (o: Out, notes: number[], step: number, volume = 0.05) =>
  notes.forEach((note, i) => note && chime(o, note, { start: i * step, seconds: step * 1.6 + 0.12, volume }));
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

// Loudness follows how much a moment matters: a mistake or the boss above a reward, the frequent pops lowest.
export const SFX = {
  throw: (o: Out) => noise(o, [900, 2200], { seconds: 0.09, volume: 0.11 * vary(0.2), q: 1.5 }), // a puff of air
  hit: (o: Out) => {
    for (let k = 0; k < 3; k++)
      noise(o, [2600 * vary(0.3), 1800], { start: k * 0.018, seconds: 0.035, volume: 0.07, q: 1.2 });
    tone(o, [260 * vary(0.1), 120], { seconds: 0.07, volume: 0.05 });
  }, // a cookie breaks
  pacify: (o: Out) => {
    noise(o, [1100, 260], { seconds: 0.16, volume: 0.09, type: "lowpass" });
    speak({ ...o, at: o.at + 0.07 }, one(GIGGLES), { pitch: 430 * vary(0.18), volume: 0.055, size: 0.75 });
  }, // poff, and it giggles
  grumble: (o: Out) =>
    speak(o, one(MUTTERS), { pitch: 165 * vary(0.2), volume: 0.06, size: 0.85, wobble: 0.04, rate: 18 }),
  crumb: (o: Out, step: number) => chime(o, scale(step), { seconds: 0.11, volume: 0.034 }), // crumbs caught in a row climb
  chain: (o: Out, step: number) =>
    bells(
      o,
      [0, 2, 4, 5].map((k) => scale(k + step)),
      0.06,
    ), // a chain of smiles: higher the longer it is
  levelUp: (o: Out) => bells(o, [C5, E5, G5, C6], 0.07),
  sled: (o: Out) => {
    noise(o, [500, 2000], { seconds: 0.9, volume: 0.1, q: 0.8 });
    bells(o, [E6, G5, E6, G5, E6, G5], 0.12, 0.05);
  }, // off it whizzes, jingling
  bump: (o: Out) => {
    tone(o, [230, 70], { seconds: 0.22, volume: 0.07, type: "triangle" });
    noise(o, [900, 250], { seconds: 0.2, volume: 0.07, type: "lowpass" });
    chime(o, 2350, { start: 0.03, seconds: 0.16, volume: 0.035 });
  }, // a thud in the snow, and the mug clinks
  deliver: (o: Out) => {
    bells(o, [E6, C6], 0.2, 0.06);
    noise(o, [500, 160], { start: 0.4, seconds: 0.14, volume: 0.1, type: "lowpass" });
  }, // a doorbell, unlike the level-up's rising run, and the present lands
  boss: (o: Out, night: number) => {
    tone(o, [110, 80], { seconds: 0.7, volume: 0.07, type: "sawtooth" });
    noise(o, [400, 90], { seconds: 0.5, volume: 0.15, type: "lowpass" });
    const [said, voice] = BOSSES[night];
    speak({ ...o, at: o.at + 0.25 }, said, voice);
  },
  telegraph: (o: Out) => bells(o, [E5, C6], 0.12, 0.11), // "!": step aside
  charge: (o: Out) => {
    tone(o, [160, 64], { seconds: 0.35, volume: 0.07, type: "sawtooth" });
    for (let k = 0; k < 4; k++)
      noise(o, [700, 200], { start: k * 0.09, seconds: 0.07, volume: 0.12, type: "lowpass" });
  }, // boots through the snow
  lit: (o: Out) => bells(o, [G5, E6], 0.1, 0.035),
  gift: (o: Out) => {
    noise(o, [3200, 5200], { seconds: 0.12, volume: 0.03 });
    bells(o, [C6, G6], 0.08, 0.045);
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
      [131, 2.6, 0.045],
      [262, 2.4, 0.07],
      [311, 1.8, 0.03],
      [523, 1.6, 0.045],
      [785, 0.9, 0.025],
      [1047, 0.7, 0.025],
    ])
      tone(o, [note, note * 0.995], { seconds, volume });
    noise(o, [1800, 900], { seconds: 0.05, volume: 0.08 });
  }, // the great bell: one deep stroke with its overtones
  icicle: (o: Out) => {
    noise(o, [5200, 3400], { seconds: 0.07, volume: 0.03 });
    chime(o, 2640 * vary(0.06), { seconds: 0.12, volume: 0.012 });
  },
  hiss: (o: Out) => {
    noise(o, [2400, 5200], { seconds: 1.4, volume: 0.09 });
    noise(o, [5200, 3000], { start: 0.5, seconds: 1.3, volume: 0.06 });
  }, // water on the sauna's hot stones
  ornament: (o: Out) => bells(o, [G5, C6, D5 * 2, G6], 0.11, 0.06), // a hidden ornament for the hut's tree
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
    bells(o, [G5, G5, C6], 0.12, 0.04);
  }, // calmed grumps start to dance
  // the elves' helps
  reindeer: (o: Out) => bells(o, [G6, E6, G6], 0.06, 0.03), // its harness bells, as it stops by him
  hush: (o: Out) => bells(o, [E6, G6, E6, G6], 0.06, 0.045),
  shield: (o: Out) => {
    for (const start of [0, 0.03, 0.09, 0.16])
      noise(o, [4800 * vary(0.2), 2600], { start, seconds: 0.05, volume: 0.12, q: 2 });
    chime(o, 1980, { seconds: 0.35, volume: 0.05 });
  }, // ice cracks: high, where a lost mug is low
  cocoa: (o: Out) => bells(o, [C5, G5, C6], 0.09),
  choose: (o: Out) => tone(o, [1250, 820], { seconds: 0.035, volume: 0.025, type: "triangle" }), // wood on wood
  take: (o: Out) => bells(o, [G5, C6], 0.06, 0.04),
  evolve: (o: Out) => bells(o, [G5, C6, E6, G6, 0, C6, E6, G6], 0.07, 0.06), // the night's big payoff: the take's rise, run twice
  refuse: (o: Out) => {
    for (const start of [0, 0.09])
      tone(o, [300, 170], { start, seconds: 0.08, volume: 0.045, type: "triangle" });
  }, // two dull knocks
  door: (o: Out) => {
    tone(o, [220, 110], { seconds: 0.08, volume: 0.12, type: "triangle" });
    for (let k = 0; k < 9; k++)
      noise(o, [520 + k * 45, 480 + k * 45], {
        start: 0.08 + k * (0.028 - k * 0.001),
        seconds: 0.03,
        volume: 0.07,
        q: 9,
      });
  }, // the latch, then old hinges creak
  // the last line of Silent Night (public domain)
  win: (o: Out) => bells(o, [C6, 0, G5, 0, E5, 0, G5, 0, 0, F5, D5, 0, C5], 0.16),
  sleep: (o: Out) =>
    speak({ ...o, at: o.at + 0.15 }, [["a", 1.5, 0.5, 1]], { pitch: 230, volume: 0.12, wobble: 0.02 }), // a yawn sliding down, after the last bump's hit
};
