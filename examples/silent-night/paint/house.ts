import { type C, Layer, OUT, SNOWR, WOOD, hex, part, pick, ramp, shade } from "./brush";

// The night's houses, 44 px wide, the door's foot at (0, 0).

type House = { walls?: C[]; bulbs?: 0 | 1 }; // painted planks, else logs; a delivered one's lights, every other one lit
export const PAINTS = [
  ramp("5a1a1c 8f2a25 b8332f cf5548"), // Finnish red
  ramp("7a5220 b8862f d9ac50 efcf80"), // ochre
  ramp("23405a 3a6485 5a8aa8 8fb8cc"), // blue
  ramp("24452f 3a6b45 5a8f5c 8cb882"), // green
];
const GLASS = ramp("f59e42 fdc35a fde68a fff6d6");
const BULB = ["ff5a4a", "fde68a", "86e0b0", "f472b6"];

function walls(l: Layer, paint?: C[]) {
  l.fill(-16, -15, 16, 0, (x, y) => {
    const row = (y + 40) % 4;
    if (row < 0.9) return paint ? paint[0] : hex("3f2818");
    return pick(paint ?? WOOD, 0.62 + x / 50 - (row / 4) * 0.16);
  });
  if (paint) for (const x of [-16, 15]) l.box(x, -15, x + 1, 0, hex("eef4f8"));
  else
    for (const s of [-1, 1])
      for (let k = 0; k < 4; k++)
        l.ball([s * 16, -13 + k * 4], [1.7, 1.7], ramp("5a3a24 a87850 d9a066"), [0.4, -0.6]);
}

function openings(l: Layer) {
  l.box(-4, -11, 3, 0, hex("3f2818"));
  l.fill(-3, -10, 2, 0, (x) => pick(ramp("5a1a1c 8f2a25 c8423b"), 0.55 + x / 12));
  l.ball([-0.5, -7], [2, 2], ramp("1f4a2a 4a8f4e"));
  l.dot(-0.5, -7, hex("c8423b"));
  l.dot(1.5, -4, hex("fde68a"));
  for (const x0 of [-13, 6]) {
    l.box(x0, -12, x0 + 7, -5, hex("3f2818"));
    l.fill(x0 + 1, -11, x0 + 6, -6, (x, y) => pick(GLASS, 0.85 + (y + 8) / 12 - Math.abs(x - x0 - 3.5) / 12));
    l.box(x0 + 3, -11, x0 + 3, -6, hex("a87850"));
    l.box(x0 + 1, -9, x0 + 6, -9, hex("a87850"));
    l.box(x0 - 0.6, -4.5, x0 + 7.6, -4, hex("eef4f8"));
  }
}

function roof(l: Layer) {
  l.fill(-23, -33, 23, -11, (x, y) => {
    const r = y + 33,
      half = 2.6 + r * 1.06;
    if (Math.abs(x) > half || y > -13.4 + Math.sin(x * 1.5) * 1.1) return null;
    return pick(SNOWR, 0.86 + x / 60 - r / 48 + Math.sin(x / 4 + y / 3) * 0.05);
  });
}

/** Lights along the eaves. */
function lights(b: Layer, blink: 0 | 1) {
  for (let x = -19, k = 0; x <= 19; x += 4, k++) {
    const y = -14 + (k % 2);
    b.dot(x, y, hex(k % 2 === blink ? BULB[k % 4] : "5a3a46"), 2);
    b.dot(x, y - 1, OUT);
  }
  for (let r = 0, k = 1; r < 17; r += 4, k++)
    for (const s of [-1, 1])
      b.dot(s * (3 + r * 1.06), -31 + r, hex(k % 2 === blink ? BULB[(k + 1) % 4] : "5a3a46"), 2);
}

export function house(b: Layer, { walls: paint, bulbs }: House = {}) {
  part(b, (l) => chimney(l, 6, -36, -18));
  part(b, (l) => {
    walls(l, paint);
    openings(l);
  });
  part(b, roof);
  if (bulbs !== undefined) lights(b, bulbs);
  shade(b, 0, 0, 21);
}

const chimney = (l: Layer, x0: number, top: number, foot: number) =>
  l.fill(x0, top, x0 + 5, foot, (x, y) =>
    y < top + 2
      ? hex("ffffff")
      : (y + 60) % 3 < 0.8
        ? hex("5a1a1c")
        : pick(ramp("6a2320 8f2a25 c8423b"), 0.4 + (x - x0) / 9),
  );
/** Planks from `top` to the ground, `half` px to each side, white boards at the corners. */
const planks = (l: Layer, half: number, top: number, paint: C[]) => {
  l.fill(-half, top, half, 0, (x, y) =>
    (y + 60) % 4 < 0.9 ? paint[0] : pick(paint, 0.62 + x / (half * 3) - (((y + 60) % 4) / 4) * 0.16),
  );
  for (const x of [-half, half - 1]) l.box(x, top, x + 1, 0, hex("eef4f8"));
};
/** A snowed-in gable from its ridge `top` to the eaves. */
const gable = (l: Layer, half: number, top: number, eaves: number) =>
  l.fill(-half, top, half, eaves + 2, (x, y) => {
    const r = (y - top) / (eaves - top);
    if (Math.abs(x) > 2 + r * (half - 2) || y > eaves + Math.sin(x * 1.5) * 1.1) return null;
    return pick(SNOWR, 0.86 + x / 60 - r * 0.45 + Math.sin(x / 4 + y / 3) * 0.05);
  });
function pane(l: Layer, x0: number, y0: number, w = 6, h = 6) {
  l.box(x0 - 1, y0 - 1, x0 + w, y0 + h, hex("3f2818"));
  l.fill(x0, y0, x0 + w - 1, y0 + h - 1, (x, y) =>
    pick(GLASS, 0.8 + (y - y0) / 14 - Math.abs(x - x0 - w / 2) / 12),
  );
  l.box(x0 + w / 2 - 0.5, y0, x0 + w / 2 - 0.4, y0 + h - 1, hex("a87850"));
  l.box(x0 - 1, y0 + h, x0 + w, y0 + h, hex("eef4f8"));
}
function door(l: Layer, x0: number, tall: number, tone = ramp("5a1a1c 8f2a25 c8423b")) {
  l.box(x0 - 1, -tall - 1, x0 + 6, 0, hex("3f2818"));
  l.fill(x0, -tall, x0 + 5, 0, (x) => pick(tone, 0.5 + (x - x0) / 12));
  l.dot(x0 + 4, -4, hex("fde68a"));
}

/** Two storeys, narrow, with a round window in its gable. */
export function townhouse(b: Layer, paint: C[]) {
  part(b, (l) => chimney(l, 6, -46, -26));
  part(b, (l) => {
    planks(l, 13, -27, paint);
    door(l, -3, 10);
    for (const x of [-11, 6]) {
      pane(l, x, -10, 5);
      pane(l, x, -23, 5);
    }
    pane(l, -3, -23);
  });
  part(b, (l) => gable(l, 18, -44, -26));
  part(b, (l) => l.ball([0, -33], [2.6, 2.6], GLASS));
  shade(b, 0, 0, 17);
}

/** The bakery: a wide window under a striped awning, a pretzel on its sign. */
export function bakery(b: Layer) {
  part(b, (l) => chimney(l, 6, -37, -20));
  part(b, (l) => {
    planks(l, 17, -17, PAINTS[1]);
    door(l, 8, 10, ramp("23405a 3a6485 5a8aa8"));
    pane(l, -14, -9, 18, 6);
    for (const [x, c] of [
      [-12, "c98a2c"],
      [-8, "a87850"],
      [-3, "c98a2c"],
      [1, "a87850"],
    ] as const)
      l.ball([x, -4.6], [1.7, 1.2], [hex(c), hex("f0c878")]);
  });
  part(b, (l) => gable(l, 23, -34, -16));
  part(b, (l) =>
    l.fill(-16, -15, 6, -10, (x, y) =>
      y > -11 && Math.floor((x + 40) / 3) % 2
        ? null
        : Math.floor((x + 40) / 3) % 2
          ? hex("eef4f8")
          : hex("c8423b"),
    ),
  );
  part(b, (l) => {
    l.ball([0, -23], [5, 4.4], WOOD);
    const dough = hex("fde68a");
    for (const s of [-1, 1]) {
      l.line([s * 0.6, -25], [s * 3, -25.6], 1, dough); // a pretzel
      l.line([s * 3.4, -24.6], [s * 3, -22.6], 1, dough);
      l.line([s * 2.6, -22], [-s * 1.4, -20.6], 1, dough);
      l.line([s * 0.4, -24.6], [s * 1.8, -22], 1, dough);
    }
  });
  shade(b, 0, 0, 21);
}

/** A big dark-red barn with crossed doors and hay in its loft. */
export function barn(b: Layer) {
  part(b, (l) => chimney(l, 9, -38, -20));
  part(b, (l) => {
    planks(l, 20, -19, ramp("45181f 70262c 8f3434 a84a44"));
    l.box(-9, -14, 8, 0, hex("eef4f8"));
    l.box(-8, -13, 7, 0, hex("5a1f22"));
    l.box(-1, -13, 0, 0, hex("eef4f8"));
    for (const x0 of [-8, 1]) {
      l.line([x0, -12], [x0 + 5, -1], 1, hex("d5e1ee"));
      l.line([x0 + 5, -12], [x0, -1], 1, hex("d5e1ee"));
    }
    for (const x of [-17, 12]) pane(l, x, -10, 5, 5);
  });
  part(b, (l) => gable(l, 26, -35, -18));
  part(b, (l) => {
    l.box(-4, -25, 3, -19, hex("3f2818"));
    l.fill(-4, -22, 3, -19, (x, y) => pick(ramp("a8702c d9a03c f3cc66"), 0.5 + Math.sin(x * 2 + y) / 3));
  });
  shade(b, 0, 0, 24);
}

/** The sauna: a barrel on its side, its door facing us, a stovepipe on top. */
export function sauna(b: Layer) {
  part(b, (l) => {
    l.fill(8, -34, 11, -22, (x) => pick(ramp("2e343e 5f6c7e 97a5b8"), 0.3 + (x - 8) / 5));
    l.box(6, -36, 13, -34, hex("2e343e"));
  });
  part(b, (l) => {
    l.fill(-18, -27, 18, 0, (x, y) => {
      if (Math.hypot(x / 17, (y + 13.5) / 14) > 1) return null;
      if (Math.hypot(x / 14.6, (y + 13.5) / 11.8) > 1)
        return pick(ramp("5a3a24 8f6240 b98a58"), 0.6 + x / 40);
      return (Math.round(x) + 40) % 4 === 0
        ? hex("6b4630")
        : pick(ramp("8f6240 b98a58 dcb27c"), 0.55 + x / 40);
    });
    door(l, -3, 17, ramp("5a3a24 7a4e34 a87850"));
    pane(l, -2, -15, 4, 4);
  });
  part(b, (l) =>
    l.fill(-15, -30, 15, -19, (x, y) => {
      const top = -13.5 - 14.6 * Math.sqrt(Math.max(0, 1 - (x / 17) ** 2));
      return y < top - 1.5 || y > top + 3 + Math.sin(x * 1.3)
        ? null
        : pick(SNOWR, 0.92 + x / 60 - (y - top) / 14);
    }),
  );
  shade(b, 0, 0, 18);
}

/** The village's chapel: white walls, a pointed door, and a bell in its tower. */
export function chapel(b: Layer) {
  const white = ramp("a9bcd6 cfdded eef4f8 ffffff");
  part(b, (l) => {
    planks(l, 16, -17, white);
    for (const x of [-13, 8]) {
      pane(l, x, -11, 5, 7);
      l.box(x + 1, -13, x + 3, -12, GLASS[2]);
    }
  });
  part(b, (l) => gable(l, 21, -32, -16));
  part(b, (l) => {
    planks(l, 7, -36, white);
    door(l, -3, 11);
    l.box(-1, -13, 0, -12, hex("3f2818"));
    l.fill(-4, -33, 3, -24, (x, y) => (Math.hypot(x + 0.5, Math.min(0, y + 29)) < 4 ? hex("2b3446") : null));
    l.ball([-0.5, -27], [2.4, 2.8], ramp("8a5a1c f0c050 fde68a"), [0.4, -0.6]);
    l.dot(-0.5, -24, OUT);
  });
  part(b, (l) => gable(l, 10, -50, -35));
  part(b, (l) => {
    for (const [x, y] of [
      [0, -55],
      [-1, -54],
      [0, -54],
      [1, -54],
      [0, -53],
      [0, -52],
    ])
      l.dot(x - 0.5, y, hex("fde68a"));
  });
  shade(b, 0, 0, 20);
}
