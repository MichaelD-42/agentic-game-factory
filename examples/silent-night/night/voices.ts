import type { Syllable, Voice } from "./synth";

// What a grump mutters, and how it giggles once it is calm.
export const MUTTERS: Syllable[][] = [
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
export const GIGGLES: Syllable[][] = [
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

/** How each night's boss speaks as he comes in: the General barks, the Choirmaster sings, the Fir creaks, the Frost Grump shivers, the
 * Carousel wheezes round and round, the Baker grumbles into his moustache, the Yeti yodels, the Colonel rattles like a toy, and the King laughs. */
export const BOSSES: [Syllable[], Voice][] = [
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
      ["o", 0.8, 1.3, 0.5],
      ["u", 1.3, 1, 0.16],
      ["o", 1.05, 0.55, 0.7],
    ],
    { pitch: 92, volume: 0.36, wobble: 0.07, rate: 22, size: 1.2 },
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
      ["o", 0.8, 1.3, 0.24],
      ["e", 1.3, 0.8, 0.24],
      ["o", 0.8, 1.4, 0.24],
      ["a", 1.4, 0.6, 0.6],
    ],
    { pitch: 140, volume: 0.3, wobble: 0.06, rate: 7, size: 1.1 },
  ],
  [
    [
      ["m", 1, 1.1, 0.22],
      ["a", 1.3, 0.9, 0.18],
      ["m", 0.9, 0.9, 0.12],
      ["o", 1.1, 0.6, 0.5],
    ],
    { pitch: 112, volume: 0.34, wobble: 0.05, rate: 9 },
  ],
  [
    [
      ["o", 0.7, 1, 0.22],
      ["a", 1.5, 1.6, 0.26],
      ["o", 1, 0.95, 0.2],
      ["a", 1.6, 0.6, 0.8],
    ],
    { pitch: 96, volume: 0.36, wobble: 0.05, rate: 12, size: 1.25 },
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
