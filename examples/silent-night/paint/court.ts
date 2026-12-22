import { type Layer, ramp } from "./brush";
import { baker } from "./baker";
import { carousel } from "./carousel";
import { choirmaster, king } from "./beasts";
import { type Face, type Stance, leaning } from "./faces";
import { officer } from "./officer";
import { grumpyFir } from "./grumpyfir";
import { yeti } from "./yeti";
import { frostGrump } from "./rime";

/** How many px a boss's px is painted: he towers over the Wichtel, the King over them all. */
const SCALE = {
  general: 1.2,
  colonel: 1.2,
  choir: 1.25,
  grumpyfir: 1.2,
  frost: 1.25,
  carousel: 1.25,
  baker: 1.25,
  yeti: 1.2,
  king: 1.4,
};
type Paint = (l: Layer) => void;
type Picture = [key: string, paint: Paint, scale?: number];
type Boss<More> = (l: Layer, stance: Stance & More) => void;
type Shot<More> = Stance & More;

/** A boss's twenty frames, `<name>-<frame>` as night/looks.ts asks for them: his march in three faces, his warning, his charge,
 * how he reels, and how he waves once calm. */
function frames<More>(
  name: string,
  boss: Boss<More>,
  always: Partial<More>,
  acts: Record<string, Partial<Shot<More>>[]>,
): Picture[] {
  const shot = (stance: Partial<Shot<More>>): Paint =>
    leaning((l) => boss(l, { ...always, ...stance } as Shot<More>), stance.lean ?? 0);
  const scale = SCALE[name as keyof typeof SCALE];
  return [
    ...(["grumpy", "blink", "chomp"] as Face[]).flatMap((face) =>
      [0, 1, 2].map((legs): Picture => [
        `${name}-${face}-${legs}`,
        shot({ face, legs } as Partial<Shot<More>>),
        scale,
      ]),
    ),
    ...Object.entries(acts).flatMap(([act, shots]) =>
      shots.map((s, k): Picture => [`${name}-${act}-${k}`, shot(s), scale]),
    ),
  ];
}

const GRUMPY = { face: "grumpy" } as const;
const CHOMP = [0, 1, 2].map((legs) => ({ face: "chomp", legs }) as const);
const DIZZY = [-1, 1].map((side) => ({ face: "dizzy", lean: side * 6 }) as const);
const CALM = { face: "calm" } as const;
const STOMP = [CHOMP[1], GRUMPY, CHOMP[2], GRUMPY];

export const GENERAL = { coat: ramp("5a181c 8f2a2c c03a34 e2685a"), plume: ramp("7a1f2a c8423b ff8a7a") };
export const COLONEL = { coat: ramp("16382a 235a3c 35804e 6ab070"), plume: ramp("1a3d2a 2f7a44 6ac070") };

export const COURT: Picture[] = [
  ...frames("general", officer, GENERAL, {
    warn: STOMP,
    lean: [CHOMP[1], CHOMP[2]].map((s) => ({ ...s, lean: 12 })),
    dizzy: DIZZY,
    calm: [CALM, { ...CALM, wave: 0 }, { ...CALM, wave: 1, legs: 1 }],
  }),
  ...frames(
    "colonel",
    officer,
    { ...COLONEL, key: "flat", cannon: true },
    {
      warn: [{ ...CHOMP[1], spark: true }, GRUMPY, { ...CHOMP[2], spark: true }, GRUMPY],
      lean: [0, 1].map((puff) => ({ ...CHOMP[0], puff })),
      dizzy: [{ face: "dizzy" }, { face: "dizzy", key: "edge" }],
      calm: [CALM, { ...CALM, cannon: false, wave: 0 }, { ...CALM, cannon: false, wave: 1, legs: 1 }],
    },
  ),
  ...frames(
    "choir",
    choirmaster,
    {},
    {
      warn: [0, 1, 2, 3].map((k) =>
        k % 2 ? { ...CHOMP[0], baton: "wag" as const } : { ...GRUMPY, baton: "up" as const },
      ),
      lean: [
        { ...CHOMP[1], baton: "out" },
        { ...CHOMP[2], baton: "wag" },
      ],
      dizzy: DIZZY,
      calm: [CALM, { ...CALM, baton: "up" }, { ...CALM, baton: "wag", legs: 1 }],
    },
  ),
  ...frames(
    "grumpyfir",
    grumpyFir,
    {},
    {
      warn: [0, 1, 2, 3].map((k) => (k % 2 ? { ...CHOMP[0], arms: 1 } : { ...GRUMPY, arms: 0.7 })),
      lean: [-7, 7].map((lean) => ({ ...CHOMP[0], arms: 0.4, lean })),
      dizzy: DIZZY.map((s) => ({ ...s, tangled: true, arms: 0 })),
      calm: [CALM, { ...CALM, arms: 0.5 }, { ...CALM, arms: 0.8, legs: 1 }].map((s) => ({ ...s, lit: true })),
    },
  ),
  ...frames(
    "frost",
    frostGrump,
    {},
    {
      warn: [0, 1, 2, 3].map((k) =>
        k % 2 ? { ...CHOMP[0], ball: "up" as const } : { ...GRUMPY, ball: "chest" as const },
      ),
      lean: [CHOMP[1], CHOMP[2]].map((s) => ({ ...s, lean: 10 })),
      dizzy: DIZZY,
      calm: [CALM, { ...CALM, ball: "chest" }, { ...CALM, ball: "chest", legs: 1 }],
    },
  ),
  ...frames(
    "carousel",
    carousel,
    {},
    {
      warn: [0, 1, 2, 3].map((k) => ({ ...(k % 2 ? CHOMP[0] : GRUMPY), spin: k * 2 })), // turning faster than it walks
      lean: [0, 1].map((spin) => ({ ...CHOMP[0], spin, bare: true })),
      dizzy: DIZZY.map((s) => ({ ...s, bare: true })),
      calm: [0, 1, 2].map((spin) => ({ ...CALM, spin, lit: true, legs: Number(spin === 2) })),
    },
  ),
  ...frames(
    "baker",
    baker,
    {},
    {
      warn: [0, 1, 2, 3].map((k) =>
        k % 2
          ? { ...CHOMP[0], tool: "dough" as const }
          : { ...GRUMPY, tool: "dough" as const, legs: 1 + (k >> 1) },
      ),
      lean: [CHOMP[1], CHOMP[2]].map((s) => ({ ...s, tool: "none" as const, lean: 9 })),
      dizzy: DIZZY.map((s) => ({ ...s, tool: "none" as const })),
      calm: [CALM, { ...CALM, tool: "up" }, { ...CALM, tool: "up", legs: 1 }],
    },
  ),
  ...frames(
    "yeti",
    yeti,
    {},
    {
      warn: [0, 1, 2, 3].map((k) =>
        k % 2 ? { ...CHOMP[0], arms: "up" as const } : { ...GRUMPY, legs: 1 + (k >> 1), arms: "up" as const },
      ),
      lean: [
        { ...CHOMP[1], arms: "chest" },
        { ...CHOMP[2], arms: "down" },
      ],
      dizzy: DIZZY.map((s) => ({ ...s, capped: true })),
      calm: [CALM, { ...CALM, arms: "ears" as const }, { ...CALM, arms: "ears" as const, legs: 1 }].map(
        (s) => ({
          ...s,
          hat: true,
        }),
      ),
    },
  ),
  ...frames(
    "king",
    king,
    { holds: true },
    {
      warn: STOMP,
      lean: [CHOMP[1], CHOMP[2]].map((s) => ({ ...s, lean: 10 })),
      dizzy: DIZZY,
      calm: [CALM, { ...CALM, legs: 1 }, { ...CALM, legs: 2 }],
    },
  ),
  ["king", (l) => king(l, {})],
  ["king-calm", (l) => king(l, CALM)],
  ["king-stride-1", (l) => king(l, { legs: 1 })],
  ["king-stride-2", (l) => king(l, { legs: 2 })],
];
