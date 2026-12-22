import { type At, BROWN, type C, GREEN, LILA, Layer, OUT, PINK, RED, SNOWR, hex, part, ramp } from "./brush";
import { HATS, ICE, type Wear, dressed } from "./wear";

// A grump at the night's size, its feet on y 0, facing right.

export type Mood = "scowl" | "blink" | "shout" | "gape" | "smile";
export type Look = {
  coat?: C[];
  tough?: number; // 0 to 3: a frown, brows, thick brows, bared teeth
  shape?: number; // 0 round, 1 squat, 2 tall
  wear?: Wear[];
  mood?: Mood;
  frame?: number; // of its waddle
  joy?: boolean; // arms up
  ears?: "up" | "back"; // a hood's
  size?: number; // times the others
  hold?: "snow" | "ice"; // in its hand
  raise?: boolean; // held up to throw
  lift?: number; // px it is over the ground
  tucked?: boolean; // its feet off the ground
};
export const TEAL = ramp("1f3a44 34626c 588e96 86b7b8 c2e2dc"),
  RUST = ramp("55281a 8a482a b86e3e dc9860 f4c794");
const SHAPES: At[] = [
  [8.6, 7.8],
  [9.8, 7],
  [7.8, 9],
];
const FOOT = ramp("1c2028 2e343e 4c5462");
const MOUTH = hex("7a1f2a"),
  EYE = hex("fff6d6");

function eyes(l: Layer, y: number, tough: number, mood: Mood) {
  for (const x of [-3, 3]) {
    if (mood === "smile") {
      l.box(x - 1, y - 1, x + 1, y - 1, OUT);
      l.dot(x - 2, y, OUT);
      l.dot(x + 2, y, OUT);
      l.box(x < 0 ? -6 : 5, y + 2, x < 0 ? -5 : 6, y + 2, hex("ff5f9e"));
      continue;
    }
    if (mood === "blink") {
      l.box(x - 2, y, x + 1, y, OUT);
      continue;
    }
    const wide = mood === "gape" ? 1 : 0;
    l.box(x - 2, y - 1 - wide, x + 1, y + 1, EYE);
    l.box(x, y - wide, x + 1, y + 1, OUT);
    if (mood === "gape") continue;
    // brows run down to the middle, the thicker the tougher
    const s = x < 0 ? 1 : -1;
    for (let k = -2; k <= 2; k++) {
      const by = y - 2 + Math.round((k * s) / 2);
      l.box(x + k - 0.5, by - (tough > 1 ? 1 : 0), x + k - 0.5, by, OUT);
    }
  }
}

function mouth(l: Layer, y: number, tough: number, mood: Mood) {
  if (mood === "shout" || mood === "gape") {
    const r = mood === "shout" ? 2.6 : 1.7;
    l.ball([0.3, y + 1], [r + 0.8, r], [OUT, OUT]);
    l.ball([0.3, y + 1.4], [r - 0.3, r - 1], [MOUTH, MOUTH]);
  } else if (mood === "smile") {
    l.box(-2, y + 1, 2, y + 1, OUT);
    l.dot(-3, y, OUT);
    l.dot(3, y, OUT);
  } else if (tough === 3) {
    l.box(-4, y - 1, 4, y + 2, OUT);
    l.box(-3, y, 3, y + 1, EYE);
    for (const x of [-1, 1]) l.box(x, y, x, y + 1, OUT);
  } else {
    l.box(-2, y, 2, y, OUT);
    l.dot(-3, y + 1, OUT);
    l.dot(3, y + 1, OUT);
  }
}

const SMALL: readonly Wear[] = ["crown", "badge", "bow", "wreath", "antlers"]; // sit on the head, not over the brow

/** The plain grumps' looks: each its own fur, build and things to wear. */
export const LOOKS: { coat: C[]; shape: number; wear: Wear[] }[] = [
  { coat: GREEN, shape: 0, wear: [] },
  { coat: BROWN, shape: 1, wear: ["bobble"] },
  { coat: LILA, shape: 2, wear: ["scarf"] },
  { coat: RED, shape: 0, wear: ["muffs"] },
  { coat: TEAL, shape: 1, wear: ["antlers"] },
  { coat: RUST, shape: 0, wear: ["pot"] },
  { coat: GREEN, shape: 2, wear: ["nightcap"] },
  { coat: BROWN, shape: 0, wear: ["moustache"] },
  { coat: LILA, shape: 1, wear: ["bow"] },
  { coat: RED, shape: 2, wear: ["patch"] },
  { coat: TEAL, shape: 0, wear: ["bobble", "scarf"] },
  { coat: RUST, shape: 1, wear: ["fang"] },
  { coat: GREEN, shape: 0, wear: ["wreath"] },
  { coat: BROWN, shape: 2, wear: ["antlers", "scarf"] },
  { coat: LILA, shape: 0, wear: ["nightcap"] },
  { coat: RED, shape: 1, wear: ["icicles"] },
];

function feet(l: Layer, frame: number) {
  for (const s of [-1, 1])
    l.ball(
      [s * 3.6 + 0.4 + (frame ? 0.6 : -0.6), -1.2 - ((frame === 1) === s > 0 ? 1.4 : 0)],
      [2.8, 1.9],
      FOOT,
      [0.4, -0.7],
    );
}

/** Its paws: at its sides as it waddles, up for joy or to throw. */
function paws(l: Layer, { frame = 0, joy = false, hold, raise }: Look, coat: C[], [rx, cy]: At) {
  for (const s of [-1, 1]) {
    const up = joy || (s > 0 && hold && raise);
    const beat = frame === Number(s > 0);
    const wave = joy && beat ? 1.5 : 0;
    const ay = up ? cy - 4 - wave : cy + 3 + (beat ? -1 : 1);
    l.ball([s * (rx + 0.6), ay], [2.2, up ? 3 : 2.6], coat, [0.4, -0.6]);
  }
}

function scarf(l: Layer, rx: number, y: number) {
  l.fill(-rx, y, rx, y + 2.2, (x) =>
    Math.abs(x) < rx * 0.86 ? (Math.floor((x + 40) / 2) % 2 ? hex("eef4f8") : hex("c8423b")) : null,
  );
  for (let k = 0; k < 4; k++) l.box(3, y + 2 + k, 5, y + 2 + k, k % 2 ? hex("eef4f8") : hex("c8423b"));
}

/** The tuft on a bare head. */
function tuft(l: Layer, top: number, tone: C) {
  for (const [x, h] of [
    [-3, 1.6],
    [0, 3.2],
    [3, 2],
  ])
    l.line([x * 0.6, top + 2], [x, top - h], 1.6, tone);
}

/** The snow or ice in its hand, bigger as it throws. */
function held(b: Layer, { hold, raise }: Look, [rx, cy]: At) {
  if (!hold) return;
  const r = raise ? 3.2 : 2.6;
  const at: At = raise ? [rx + 1, cy - 9] : [rx + 2, cy + 3];
  part(b, (l) => l.ball(at, [r, r], hold === "ice" ? ICE : SNOWR, [0.4, -0.6]));
}

/** px a hat sits below the top of the head. */
const seat = (hat: Wear, mood: Mood) => (SMALL.includes(hat) ? 1.5 : mood === "smile" ? 1.8 : 3);

export function grump(b: Layer, look: Look) {
  const { tough = 0, shape = 0, wear = [], frame = 0 } = look;
  const mood = look.mood ?? "scowl";
  const coat = mood === "smile" ? PINK : (look.coat ?? GREEN);
  const { size = 1 } = look,
    [rx, ry] = SHAPES[shape].map((side) => side * size),
    cy = -1.6 - ry - (look.lift ?? 0),
    top = cy - ry,
    ey = cy - 1,
    crowned = wear.find((w) => w in HATS);
  part(b, (l) => {
    if (!look.tucked) feet(l, frame);
    if (!crowned) tuft(l, top, coat[3]);
    l.ball([0, cy], [rx, ry], coat, [0.45, -0.65], { fuzz: 0.12 });
    for (const [x, y] of [
      [-5, 3],
      [4, 5],
      [-2, 6],
      [6, 1],
      [-6, -1],
    ])
      if (Math.hypot(x / rx, y / ry) < 0.85)
        l.line([x, cy + y], [x + 0.5, cy + y + 1.2], 0.8, coat[y > 2 ? 1 : 2]);
    paws(l, look, coat, [rx, cy]);
    eyes(l, ey, tough, mood);
    mouth(l, cy + 3, tough, mood);
    dressed(l, wear, ey, cy + 3);
    if (wear.includes("scarf")) scarf(l, rx, cy + ry * 0.74);
  });
  if (crowned) part(b, (l) => HATS[crowned]!(l, top + seat(crowned, mood), rx * 0.86, look.ears));
  held(b, look, [rx, cy]);
}

/** The sledge a charger lies on, 24 px long. */
export function sledge(b: Layer) {
  part(b, (l) => {
    l.box(-11, -5, 11, -4, hex("a8302c"));
    l.box(-11, -5, 11, -5, hex("d9524a"));
    for (const x of [-8, 0, 7]) l.box(x, -3, x + 1, -2, hex("6b4a2c"));
    l.box(-12, -1, 12, -1, hex("f0c050"));
    l.line([11, -1.5], [13, -5], 1, hex("f0c050"));
  });
}
