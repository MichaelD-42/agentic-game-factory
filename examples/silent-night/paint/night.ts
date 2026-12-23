import { COURT } from "./court";
import { GOLD, type Layer, hex, view as canvas, RED, GREEN, LILA, BROWN } from "./brush";
import { ICE } from "./wear";
import { drummer } from "./drummer";
import { type Look, LOOKS, RUST, TEAL, grump, sledge } from "./grump";
import { cocoaStand } from "./cocoa";
import { PAINTS, bakery, barn, chapel, house, sauna, townhouse } from "./house";
import { KIN, hat, kin } from "./kin";
import type { Pose } from "./kinwear";
import { santa } from "./santa";
import { CLOTHS, GEARS, type Drill, soldier } from "./soldier";
import { sized } from "./sizes";
import { fir } from "./things";
import { type View, WORN, walker } from "./walker";
import { PROPS } from "./props";
import { VISITORS } from "./visitors";
import { GINGERS } from "./ginger";
import { SPRIGS } from "./sprigs";
import { SLOPES } from "./slopes";
import { TREATS } from "./treats";

/** Every picture of the night's sheet by texture key, painted with its feet at (0, 0). */
export type Picture = [key: string, paint: (l: Layer) => void, scale?: number];

const GIANT = 2.5; // times as big as he is, painted finer rather than blown up

function wichtel(): Picture[] {
  const pictures: Picture[] = [
    ["wichtel-idle", (l) => walker(l)],
    ["wichtel-throw", (l) => walker(l, { thrown: true })],
    ["wichtel-bob", (l) => walker(l, { bob: true })],
    ["wichtel-blink", (l) => walker(l, { blink: true })],
    ["wichtel-stride", (l) => walker(l, { step: 0 })],
  ];
  for (const view of ["side", "front", "back"] as View[])
    for (let step = 0; step < 4; step++) {
      const key = `wichtel-${view}-${step}`;
      pictures.push([key, (l) => walker(l, { view, step })]);
      pictures.push([`${key}-throw`, (l) => walker(l, { view, step, thrown: true })]);
      pictures.push([`${key}-carry`, (l) => walker(l, { view, step, carry: true })]);
    }
  pictures.push(["wichtel-giant", (l) => walker(l), GIANT]);
  for (const view of ["side", "front", "back"] as View[])
    for (let step = 0; step < 4; step++)
      for (const carry of [false, true])
        pictures.push([
          `wichtel-giant-${view}-${step}${carry ? "-carry" : ""}`,
          (l) => walker(l, { view, step, carry }),
          GIANT,
        ]);
  for (const [name, worn] of Object.entries(WORN))
    for (const view of ["side", "front", "back"] as View[]) {
      pictures.push([`wear-${name}-${view}`, (l) => worn(l, view)]);
      pictures.push([`wear-giant-${name}-${view}`, (l) => worn(l, view), GIANT]);
    }
  return pictures;
}

const elves = () =>
  Object.keys(KIN).flatMap((who) => [
    [`${who}-hat`, (l: Layer) => hat(l, who)] as Picture,
    ...(
      [
        ["", {}],
        ["-step-0", { step: 0 }],
        ["-step-1", { step: 1 }],
        ["-blink", { blink: true }],
        ["-up", { up: true }],
        ["-bare", { up: true, bare: true }],
      ] as [string, Pose][]
    ).map(([act, pose]): Picture => [`${who}${act}`, (l) => kin(l, who, pose)]),
  ]);

const STEPS = [0, 1, 2, 3]; // of toughness
const FRAMES = [0, 1];

/** Both waddle frames of `look`, grumpy and calmed: `<key>-<frame>` and `-calm`. */
const both = (key: string, look: Look, calm: Look = {}): Picture[] =>
  FRAMES.flatMap((frame): Picture[] => [
    [`${key}-${frame}`, (l) => grump(l, { ...look, frame })],
    [
      `${key}-${frame}-calm`,
      (l) => grump(l, { ...look, hold: undefined, mood: "smile", joy: true, ...calm, frame }),
    ],
  ]);

/** A charger lies on its sledge. */
const rides = (l: Layer, look: Look) => {
  sledge(l);
  grump(l, { ...look, tucked: true, lift: 3 });
};

/** The grumps that look the same however tough they are, and the party's guests. */
function others(): Picture[] {
  const pictures: Picture[] = [];
  pictures.push(...both("golden", { coat: GOLD, size: 1.25, tough: 2 }));
  const tiddlers: Look[] = [{ coat: GREEN, wear: ["bow"] }, { coat: TEAL }, { coat: BROWN }];
  tiddlers.forEach((look, k) => pictures.push(...both(`tiddler-${k}`, { ...look, size: 0.72 })));
  pictures.push(
    ...both("sleepyhead", { coat: RUST, wear: ["nightcap"], size: 2, shape: 1, tough: 2 }, { joy: false }),
  );
  for (const frame of FRAMES)
    pictures.push(
      [`drummer-${frame}`, (l) => drummer(l, frame, false)],
      [`drummer-${frame}-calm`, (l) => drummer(l, frame, true)],
    );
  const guests: Look["wear"][] = [["cap"], ["elf", "scarf"], ["redelf"], ["greencap", "scarf"]];
  guests.forEach((wear, k) =>
    FRAMES.forEach((frame) =>
      pictures.push([`party-${k}-${frame}`, (l) => grump(l, { wear, mood: "smile", joy: true, frame })]),
    ),
  );
  return pictures;
}

function grumps(): Picture[] {
  const pictures: Picture[] = [];
  for (const tough of STEPS) {
    LOOKS.forEach((own, k) => {
      const key = `humbug-${k}-${tough}`;
      const look = { ...own, tough };
      pictures.push(...both(key, look, { wear: ["santa"] })); // off it waddles in Santa's hat
      for (const mood of ["blink", "shout"] as const)
        for (const frame of FRAMES)
          pictures.push([`${key}-${frame}-${mood}`, (l) => grump(l, { ...look, mood, frame })]);
      pictures.push([`${key}-gape`, (l) => grump(l, { ...look, mood: "gape" })]);
    });
    pictures.push(...both(`caroler-${tough}`, { coat: LILA, wear: ["carol"], tough, mood: "shout" }));
    pictures.push(...both(`thrower-${tough}`, { coat: BROWN, wear: ["toque"], tough, hold: "snow" }));
    pictures.push(...both(`jumper-${tough}`, { coat: GREEN, wear: ["hood"], tough }));
    pictures.push(...both(`icer-${tough}`, { coat: TEAL, wear: ["crown"], tough, hold: "ice" }));
    pictures.push(...both(`ice-humbug-${tough}`, { coat: ICE, wear: ["badge"], tough }));
    const charger: Look = { coat: RED, wear: ["goggles"], tough };
    pictures.push(
      [
        `thrower-${tough}-2`,
        (l) => grump(l, { coat: BROWN, wear: ["toque"], tough, hold: "snow", raise: true }),
      ],
      [`icer-${tough}-2`, (l) => grump(l, { coat: TEAL, wear: ["crown"], tough, hold: "ice", raise: true })],
      [`jumper-${tough}-2`, (l) => grump(l, { coat: GREEN, wear: ["hood"], tough, ears: "back", shape: 1 })],
      [
        `jumper-${tough}-3`,
        (l) => grump(l, { coat: GREEN, wear: ["hood"], tough, ears: "back", tucked: true }),
      ],
      [`charger-${tough}-2`, (l) => rides(l, { ...charger, mood: "shout" })],
      [`shooter-${tough}-2`, (l) => soldier(l, CLOTHS.tin, { gun: "eye" })],
    );
    for (const frame of FRAMES)
      pictures.push(
        [`charger-${tough}-${frame}`, (l) => rides(l, { ...charger, frame })],
        [`charger-${tough}-${frame}-calm`, (l) => rides(l, { ...charger, mood: "smile", frame })],
        [`shooter-${tough}-${frame}`, (l) => soldier(l, CLOTHS.tin, { gun: "hip", frame })],
        [`shooter-${tough}-${frame}-calm`, (l) => soldier(l, CLOTHS.tin, { gun: "hip", calm: true, frame })],
      );
  }
  pictures.push(...others());
  return pictures.map(([key, paint]) => [
    key,
    key.endsWith("-calm") || key.startsWith("party") ? paint : rimmed(paint),
  ]);
}

/** A grumpy grump gets a pale rim round its outline, so a dark one reads on the night's snow. */
const rimmed = (paint: (l: Layer) => void) => (l: Layer) => {
  paint(l);
  const { w } = canvas;
  const solid = l.px.map((p) => Number(p >= 0));
  solid.forEach((full, i) => {
    if (!full && (solid[i - 1] || solid[i + 1] || solid[i - w] || solid[i + w])) l.px[i] = RIM;
  });
};
const RIM = hex("93a5c4");

/** A soldier's marching frames, grumpy and calmed, and a wind-up one's standing as its key turns, from the front and the side:
 * `<cloth>-<look>[-side]-<frame>[-calm]`, `wind-` before each with the key in, and `wind-<...>-turn-<0|1>`. */
function soldiers(): Picture[] {
  const looks = [
    ...["nut", "green", "blue"].flatMap((coat, c) =>
      GEARS.map((gear, g) => ({ key: `nut-${c * GEARS.length + g}`, coat, gear })),
    ),
    ...["guard", "royal"].flatMap((coat) => GEARS.map((gear, g) => ({ key: `${coat}-${g}`, coat, gear }))),
  ];
  return looks.flatMap(({ key: name, coat, gear }) =>
    [false, true].flatMap((side) => {
      const key = side ? `${name}-side` : name;
      const shot = (at: string, drill: Drill): Picture => [
        at,
        (l) => soldier(l, CLOTHS[coat], { gear, side, ...drill }),
      ];
      return [
        ...FRAMES.flatMap((frame) =>
          [false, true].flatMap((calm) => {
            const end = `${key}-${frame}${calm ? "-calm" : ""}`;
            return [shot(end, { frame, calm }), shot(`wind-${end}`, { frame, calm, key: "flat" })];
          }),
        ),
        shot(`wind-${key}-turn-0`, { key: "flat" }),
        shot(`wind-${key}-turn-1`, { key: "edge" }),
      ];
    }),
  );
}

const SNOWED = { bare: 0.1, edged: 0.25, dusted: 0.38, snowy: 0.52, covered: 0.74 };
const TALL = { fir: 72, "fir-mid": 52, sapling: 26 };

/** Every fir upright and leaning to either side, `~1` and `~2`, and the strings of lights that hang on each size. */
function firs(): Picture[] {
  return Object.entries(TALL).flatMap(([size, tall]) => [
    ...Object.entries(SNOWED).flatMap(([name, snow]) =>
      ["", "~1", "~2"].map((end, k): Picture => [
        `${size}-${name}${end}`,
        (l) => fir(l, 0, 0, tall, { snow, lean: [0, 1, -1][k] * (tall > 30 ? 2 : 1), ground: true }),
      ]),
    ),
    ...FRAMES.map((blink): Picture => [`bulbs-${size}-${blink}`, (l) => bulbs(l, tall, blink)]),
  ]);
}

const BULB = [0xff5a4a, 0xfde68a, 0x86e0b0, 0xf472b6];
/** A string of lights over the fir's four tiers, every other bulb lit. */
function bulbs(l: Layer, tall: number, blink: number) {
  for (let tier = 1, k = 0; tier < 5; tier++) {
    const y = -tall + tall * (0.12 + tier * 0.19),
      half = tall * 0.075 * tier;
    for (let x = -half; x <= half; x += tall > 30 ? 5 : 3, k++)
      l.dot(x, y + (1 - (x / half) ** 2) * 1.6, (k + blink) % 2 ? BULB[k % 4] : 0xfde68a, tall > 30 ? 2 : 1);
  }
}

const houses = (): Picture[] => [
  ["hut-lit", (l) => house(l)],
  ["hut-far", (l) => house(l)], // the size it has on the intro's and the ending's small stage
  ...([0, 1] as const).map((bulbs): Picture => [
    `hut-decked-${bulbs}`,
    (l) => {
      house(l, { bulbs });
      for (const s of [-1, 1]) {
        fir(l, s * 30, 0, 26, { snow: 0.2, lights: true });
      }
    },
  ]),
  ...PAINTS.map((walls, k): Picture => [`cottage-${k}`, (l) => house(l, { walls })]),
  ["cottage-4", (l) => townhouse(l, PAINTS[2])],
  ["cottage-5", (l) => townhouse(l, PAINTS[0])],
  ["cottage-6", bakery],
  ["cottage-7", barn],
  ["chapel-0", chapel],
  ["sauna", sauna],
  ["cocoa-0", cocoaStand(0)],
  ["cocoa-1", cocoaStand(1)],
];

export const PICTURES: Picture[] = (
  [
    ...wichtel(),
    ...elves(),
    ["santa", (l) => santa(l)],
    ["santa-laugh", (l) => santa(l, true)],
    ...grumps(),
    ...[...GINGERS, ...SPRIGS, ...TREATS, ...SLOPES, ...VISITORS].map(([key, paint]): Picture => [
      key,
      key.endsWith("-calm") || /^sneaky-[23]$/.test(key) ? paint : rimmed(paint),
    ]),
    ...soldiers(),
    ...COURT,
    ...firs(),
    ...houses(),
    ...PROPS,
  ] as Picture[]
).map(sized);
