import { woodhorse } from "./carousel";
import { HUNG } from "./grumpyfir";
import { CRACKS } from "./cracks";
import { SIGNS } from "./signs";
import { BALLS, FALLS } from "./slopes";
import { DOUGHS } from "./ginger";
import { ROMPS } from "./romps";
import { KEEPSAKES } from "./cookies";
import { CRUMBS } from "./crumbs";
import { TRAILS } from "./visitors";
import { TRIFLES } from "./trifles";
import { ICONS } from "./icons";
import { HATS } from "./wear";
import { type C, GOLD, type Layer, OUT, SNOWR, hex, part, pick, ramp } from "./brush";
import { deer, head } from "./deer";
import { FROM } from "./faces";
import { present } from "./parcel";
import { globe, trapped } from "./globe";

// What the gifts and the grumps throw, and what bursts where it lands. Each is centred on (0, 0) but what stands on the snow.

type Paint = (l: Layer) => void;
type Picture = [key: string, paint: Paint, scale?: number];
const ICE = ramp("3d5890 5f7cb0 93abd0 c9daee f2f8fd ffffff");
const CANDY = ramp("8a1c20 c8303a e8584e");
const PINK = ramp("c8508e f472b6 fbaad2 ffe0f0");
const CORK = ramp("6a4428 9a6a40 c8965e e4bc84");

const ball =
  (r: number, tone: C[], fuzz = 0) =>
  (b: Layer) =>
    part(b, (l) => l.ball([0, 0], [r, r], tone, FROM, { fuzz }));

const cane: Paint = (b) =>
  part(b, (l) => {
    const stripe = (k: number) => (k % 5 < 2.5 ? CANDY : SNOWR);
    for (let k = 0; k < 13; k += 0.3) l.dot(3, 9 - k, stripe(k)[2], 3);
    for (let a = 0; a <= Math.PI; a += 0.05)
      l.dot(-1.5 + Math.cos(a) * 4.6, -4 - Math.sin(a) * 4.6, stripe(13 + a * 4.6)[2], 3);
    for (let k = 0; k < 13; k += 1) l.dot(5, 9 - k, stripe(k)[1]);
  });

/** Points right, the way it flies. */
const icicle: Paint = (b) =>
  part(b, (l) => {
    l.fill(-11, -5, 12, 5, (x, y) => {
      const half = 4.4 * (1 - (x + 11) / 23) ** 0.8 + Math.sin(x * 1.1) * 0.35;
      return Math.abs(y) > half ? null : pick(ICE, 0.62 - y / 11 + (x + 11) / 80);
    });
    l.line([-8, -2], [3, -1], 1, hex("ffffff"));
  });

/** A five-pointed star `r` px big, each point split into a lit and a shaded half. */
const fivePoints =
  (r: number, tone: C[]): Paint =>
  (b) =>
    part(b, (l) =>
      l.fill(-r, -r, r, r, (x, y) => {
        const a = Math.atan2(x, -y);
        const d = Math.hypot(x, y);
        const k = Math.round(a / ((Math.PI * 2) / 5));
        const off = a - (k * Math.PI * 2) / 5;
        const edge =
          (r * 0.5) / Math.cos(Math.PI / 5 - Math.abs(off)) / (0.5 + 0.62 * (Math.abs(off) / (Math.PI / 5)));
        return d > Math.min(r, edge * 1.05) ? null : pick(tone, (off > 0 ? 0.45 : 0.85) - d / r / 5);
      }),
    );

/** A four-pointed glint, bright in its middle. */
const glint =
  (r: number, tone: C[], edge = false): Paint =>
  (b) =>
    part(
      b,
      (l) =>
        l.fill(-r, -r, r, r, (x, y) =>
          Math.sqrt(Math.abs(x)) + Math.sqrt(Math.abs(y)) > Math.sqrt(r) + 0.2
            ? null
            : pick(tone, 1 - Math.hypot(x, y) / r),
        ),
      edge ? OUT : null,
    );

/** A glow for light that is added to what lies under it: black adds nothing. */
const glowing: Paint = (l) =>
  l.fill(-8, -8, 8, 8, (x, y) => {
    const d = Math.hypot(x, y) / 8.4;
    return d > 1 ? null : pick(ramp("1a1206 4a3616 8a6a30 c8a860"), 1 - d);
  });

const heart: Paint = (b) =>
  part(b, (l) =>
    l.fill(-7, -6, 7, 7, (x, y) => {
      const u = Math.abs(x) - 2.7;
      const lobe = y < 0 ? Math.hypot(u, y + 1.4) < 3.3 : Math.abs(x) < 6.2 - y * 0.98;
      return lobe ? pick(PINK, x > 1 && x < 4 && y < -1 && y > -4 ? 1 : 0.55 - y / 16 + x / 26) : null;
    }),
  );

const note: Paint = (b) =>
  part(b, (l) => {
    l.ball([-2, 4.6], [3, 2.4], SNOWR, FROM);
    l.box(0, -6, 1, 4, SNOWR[3]);
    l.line([1, -6], [5, -3], 2, SNOWR[3]);
    l.line([5, -3], [4, 0], 1, SNOWR[2]);
  });

/** A glass bauble standing in the snow. */
const bauble =
  (tone: string): Paint =>
  (b) => {
    part(b, (l) => {
      l.ball([0, -6.5], [6.4, 6.4], ramp(tone), FROM);
      l.fill(-6, -8, 6, -5, (x, y) =>
        Math.hypot(x, y + 6.5) < 6 && Math.abs(y + 6.5 - Math.abs(((x + 12) % 4) - 2) * 0.8) < 0.9
          ? GOLD[3]
          : null,
      );
      l.box(1, -11, 2, -10, hex("ffffff"));
    });
    part(b, (l) => {
      l.box(-1, -15, 1, -13, GOLD[2]);
      l.dot(0, -17, GOLD[3]);
    });
  };

/** The wind-up soldier, a key in its back. */
const toy: Paint = (b) => {
  part(b, (l) => {
    l.box(-9, -10, -6, -9, GOLD[2]);
    l.box(-10, -12, -9, -7, GOLD[3]);
  });
  part(b, (l) => {
    for (const s of [-1, 1]) l.box(s * 2.5 - 1.5, -4, s * 2.5 + 1, 0, hex("2e3a50"));
    l.fill(-5, -12, 5, -4, (x) => pick(CANDY, 0.5 + x / 12));
    l.box(-1, -11, 0, -5, GOLD[3]);
    l.fill(-4, -19, 4, -12, (x) => pick(ramp("d89a70 fccfa8 ffe4c8"), 0.55 + x / 14));
    for (const x of [-1, 2]) l.box(x, -17, x, -16, OUT);
    l.box(-1, -14, 3, -14, hex("ffffff"));
  });
  part(b, (l) => {
    l.fill(-5, -24, 5, -19, (x) => pick(ramp("161c28 2e3a50 4d5a72"), 0.5 + x / 14));
    l.box(-5, -20, 4, -19, GOLD[3]);
    l.ball([0, -25], [1.8, 1.8], CANDY, FROM);
  });
};

/** Snow flung up where something lands: a cloud that swells, opens and is gone. */
const poof =
  (k: number): Paint =>
  (l) => {
    const reach = [4, 8, 11, 13][k];
    const size = [4.6, 4.8, 3.4, 1.8][k];
    const n = 7;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + 0.4;
      const r = size * (i % 2 ? 1 : 0.8);
      l.ball([Math.cos(a) * reach, Math.sin(a) * reach * 0.6 - k * 1.5], [r, r], SNOWR, FROM);
    }
    if (k === 0) l.ball([0, 0], [6, 4.6], SNOWR, FROM);
  };

const bell: Paint = (b) =>
  part(b, (l) => {
    l.ball([0, 6], [2, 2], [GOLD[0]]);
    l.fill(-7, -7, 7, 6, (x, y) =>
      Math.abs(x) < (y > 3 ? 6.6 : 2.4 + ((y + 7) / 10) ** 0.6 * 3.4)
        ? pick(GOLD, 0.62 + x / 16 + (y > 3 ? 0.12 : 0))
        : null,
    );
    l.box(2, -3, 2, 1, hex("ffffff"));
    l.box(-1, -9, 0, -8, GOLD[2]);
  });

const cookie: Paint = (b) =>
  part(b, (l) => {
    l.ball([0, 0], [5, 5], ramp("8a5a38 b87c48 d9a066 f0c690"), FROM);
    for (const [x, y] of [
      [-2, -2],
      [2, -1],
      [-1, 2],
      [2, 3],
    ])
      l.dot(x, y, hex("4a2a18"));
  });

/** The more-cookies card: two, one over the other. */
const cookies: Paint = (b) => {
  for (const [x, y] of [
    [4, -3],
    [-4, 3],
  ])
    part(b, (l) => {
      l.ball([x, y], [5, 5], ramp("8a5a38 b87c48 d9a066 f0c690"), FROM);
      for (const [dx, dy] of [
        [-2, -2],
        [2, -1],
        [-1, 2],
        [2, 3],
      ])
        l.dot(x + dx, y + dy, hex("4a2a18"));
    });
};

export const EFFECTS: Picture[] = [
  ...ICONS,
  ...TRIFLES,
  ...CRUMBS,
  ...KEEPSAKES,
  ...ROMPS,
  ...CRACKS,
  ...DOUGHS,
  ["woodhorse", woodhorse(0, 1)],
  ...HUNG,
  ...SIGNS,
  ...BALLS,
  ...FALLS,
  ["badge-cap", (l) => HATS.cap!(l, 0, 8)], // the hut's outfit sign
  ["gift", present(15)],
  ["gift-big", present(24)],
  ["snowball", ball(8, SNOWR, 0.05)],
  ["snowball-small", ball(4.6, SNOWR)],
  [
    "iceball",
    (b) => {
      ball(5.6, ICE)(b);
      b.line([-3, 2], [1, -3], 1, hex("ffffff"));
    },
  ],
  [
    "popcork",
    (b) => {
      ball(5, CORK)(b);
      b.ball([0.6, -0.4], [2.6, 2.6], ramp("f8f4e0 ffffff"), FROM);
    },
  ],
  ...TRAILS,
  ["cork", ball(3.6, CORK)],
  ["cane", cane],
  ["icicle", icicle],
  ["star", glint(4, GOLD, true)],
  ["frost-star", glint(4, ICE, true)], // a night won on Frost
  ["xmas-star", fivePoints(10, GOLD)],
  ["beam", glowing],
  ["sparkle", glint(5, PINK, true)],
  ["glint", glint(4, PINK)],
  ["spark", glint(2.4, ramp("ffffff"))],
  ["flake", (l) => l.ball([0, 0], [1.9, 1.9], ramp("ffffff"))], // white and without an edge: its emitters tint it
  ["heart", heart],
  ["note", note],
  ["bauble", bauble("6a1418 a8242c d8403e f58a78")],
  ["bauble-green", bauble("16382a 235a3c 35804e 8ad090")],
  ["bauble-ice", bauble("3d5890 6f8fc0 a8c0e0 f2f8fd")],
  ["toy", toy],
  ["galloper", deer(false)],
  ["galloper-1", deer(true)],
  ["reindeer", (b) => head(b, -19, 33)],
  ["bell", bell],
  ["globe", globe],
  ["globe-santa", (b) => trapped(b, 0, 0)],
  ["globe-elf", (b) => trapped(b, 0, 0, true)],
  ["cookie", cookie],
  ["cookies", cookies],
  ...[0, 1, 2, 3].map((k): Picture => [`poof-${k}`, poof(k)]),
];
