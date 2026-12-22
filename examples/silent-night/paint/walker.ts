import { type At, type C, Layer, OUT, hex, part, pick, ramp } from "./brush";

// The Wichtel at the night's size, his boots on y 0, seen from the side (facing right), the front or the back.

export type View = "side" | "front" | "back";
/** `step` 0 to 3: a stride, feet together, the other stride, together; none as he stands. */
export type Gait = {
  view?: View;
  step?: number;
  thrown?: boolean;
  carry?: boolean;
  blink?: boolean;
  bob?: boolean;
};
const FELT = ramp("5a181b 8f2a25 b8332f d9483e f07a62");
const BEARD = ramp("8f9cb4 c3cede e6edf4 ffffff");
const WOOL = ramp("2b2f38 434955 5f6673 7f8793");
const BOOT = ramp("33251c 5a3f2c 7a573c a07a56");
const SKIN = ramp("d98c66 eeb08a fcd2ae");
const NOSE = ramp("c8604a e88a70 ffc0a4");

function legs(l: Layer, view: View, step?: number) {
  for (const s of [-1, 1]) {
    const on = step === undefined || step % 2 === 1 ? 0 : (step === 0 ? 1 : -1) * s;
    const x = view === "side" ? s * 3.5 + on * 2.5 : s * 3.8;
    const lift = view === "side" ? (on < 0 ? 1 : 0) : on > 0 ? 2 : 0;
    l.box(x - 2, -5 - lift, x + 1, -2 - lift, BOOT[1]);
    l.ball([x + (view === "side" ? 1 : 0), -1.4 - lift], [3.3, 2.1], BOOT, [0.4, -0.7]);
  }
}

function trunk(l: Layer) {
  const y = 0;
  l.fill(-10, -14, 10, -3, (x, v) => {
    const half = 6.4 + (v - y + 14) * 0.26;
    return Math.abs(x) > half
      ? null
      : v > y - 4.4
        ? WOOL[0]
        : pick(WOOL, 0.5 + x / half / 2.6 + ((Math.round(x) + Math.round(v)) % 2 ? 0.04 : -0.04));
  });
  l.box(-8, y - 7, 8, y - 6, hex("6b4a2c"));
}

function arm(l: Layer, s: 1 | -1, hand: At) {
  l.line([s * 7, -11.5], hand, 3.4, WOOL[s > 0 ? 2 : 1]);
  l.ball(hand, [2.4, 2.4], FELT, [0.3, -0.6]);
}

function beard(l: Layer, x0: number, y: number) {
  l.fill(x0 - 9, y - 18, x0 + 9, y - 5, (x, v) => {
    const t = (v - y + 18) / 13,
      half = 7 * Math.sqrt(Math.max(0, 1 - Math.max(0, t - 0.25) ** 2 * 1.6));
    if (Math.abs(x - x0) > half || t > 0.98 - Math.abs(x - x0) * 0.03) return null;
    const lock = Math.sin((x - x0) * 1.5 + Math.sin(v / 2.4) * 1.4);
    return pick(BEARD, 0.72 + (x - x0) / 34 + (lock < -0.72 ? -0.3 : 0) - t * 0.08);
  });
}

/** From behind, his white hair under the cap. */
const hair = (l: Layer, y: number) =>
  l.fill(-8, y - 22, 8, y - 14, (x, v) =>
    Math.abs(x) < 7.5 - Math.max(0, v - y + 17)
      ? pick(BEARD, 0.62 + x / 30 + (Math.round(x) % 3 ? 0 : -0.25))
      : null,
  );

function face(l: Layer, x0: number, y: number, blink = false) {
  l.fill(x0 - 7, y - 21, x0 + 7, y - 15, (x, v) =>
    Math.hypot((x - x0) / 7.4, (v - y + 18) / 4) < 1 ? SKIN[x > x0 - 4 ? 2 : 1] : null,
  );
  for (const x of [x0 - 4, x0 + 3]) {
    if (blink) l.box(x, y - 18, x + 1, y - 18, OUT);
    else {
      l.box(x, y - 19, x + 1, y - 17, OUT);
      l.dot(x + 1, y - 19, hex("ffffff"));
    }
  }
  for (const x of [x0 - 6, x0 + 5]) l.box(x, y - 17, x + 1, y - 17, hex("f09a8a"));
  l.fill(x0 - 6, y - 15, x0 + 6, y - 12, (x, v) =>
    // his moustache
    v < y - 12.6 - (Math.abs(x - x0) < 1 ? 1 : 0)
      ? BEARD[3]
      : Math.abs(x - x0) > 1 && Math.abs(x - x0) < 5
        ? BEARD[1]
        : null,
  );
  l.ball([x0, y - 15.5], [2.3, 2], NOSE, [0.4, -0.7]);
}

/** The cap from its brim up, its tip drawn to `lean` px aside and soft at its end. */
function cap(l: Layer, x0: number, y: number, lean: number, tone: C[] = FELT) {
  const high = 11;
  l.fill(x0 - 14, y - 22 - high, x0 + 14, y - 21, (x, v) => {
    const t = (y - 22 - v) / high;
    const c = x0 + lean * Math.max(0, t) ** 1.9,
      half = 7.8 * (1 - Math.max(0, t)) ** 0.95 + 0.9;
    if (t > 1 || Math.abs(x - c) > half) return null;
    if (t < 0.12) return tone[x > x0 + 3 ? 2 : 1];
    const fold = Math.sin(t * 9 + (x - c) / 3) > 0.9 ? -0.25 : 0;
    return pick(tone, 0.56 + (x - c) / half / 2.8 + fold);
  });
  const [tx, ty] = [x0 + lean, y - 22 - high];
  l.line([tx, ty + 1], [tx + Math.sign(lean) * 2.5, ty + 2.5], 1.8, tone[2]);
}

/** His cap's tip by step: it trails behind him, higher and lower by turns; from the front it swings. */
const TIP = { side: [-9, -7, -9, -7], front: [-5, -2, 5, 2], back: [-5, -2, 5, 2] };
const SWING = [2, 0, -2, 0]; // px his mittens swing by step

/** His arms hang beside the beard, never over it: both are drawn before it. */
function arms(b: Layer, { view = "side", step, thrown }: Gait) {
  const swing = step === undefined ? 0 : SWING[step];
  const side = view === "side";
  const hands: [At, At] = side
    ? [
        [-9.5 + swing, -5.5],
        [11 - swing, -5.5],
      ]
    : [
        [-10.5, -5.5 - Math.max(0, swing)],
        [10.5, -5.5 + Math.min(0, swing)],
      ];
  if (thrown) hands[1] = [14, -17];
  part(b, (l) => {
    arm(l, -1, hands[0]);
    arm(l, 1, hands[1]);
  });
}

export function walker(b: Layer, gait: Gait = {}) {
  const { view = "side", step, carry, blink, bob } = gait;
  const up = bob ? -1 : carry ? 1 : 0, // his head
    x0 = view === "side" ? (carry ? 3 : 1) : 0;
  const lean = step === undefined ? -7 : TIP[view][step];
  arms(b, gait);
  part(b, (l) => {
    legs(l, view, step);
    trunk(l);
  });
  part(b, (l) => {
    if (view === "back") hair(l, up);
    else {
      beard(l, x0, up);
      face(l, x0, up, blink);
    }
    cap(l, x0, up, lean);
  });
}

const PINK = ramp("b04a7a f472b6 fbb6d6");
const HORN = ramp("6b4a2c a87850 d9a066");
/** What he can wear beside his cap, over his picture, by the view he is seen from. */
export const WORN: Record<string, (l: Layer, view: View) => void> = {
  scarf: (b, view) => {
    const x0 = view === "side" ? 1 : 0;
    const stripe = (at: number) => (Math.floor((at + 40) / 2) % 2 ? hex("eef4f8") : hex("3d8a52"));
    part(b, (l) => {
      const [tail, high] = view === "front" ? [5, -10] : view === "side" ? [-8, -11] : [-4, -12];
      l.fill(tail - 2, high, tail + 1, high + 7, (_, y) => stripe(y));
    });
    part(b, (l) =>
      l.fill(x0 - 8, -14, x0 + 8, -9, (x, y) =>
        Math.abs(y + 11.8 + ((x - x0) / 9) ** 2 * 2) < 1.6 ? stripe(x) : null,
      ),
    );
  },
  earmuffs: (b, view) => {
    for (const x of view === "side" ? [-6] : [-8, 8])
      part(b, (l) => l.ball([x, -17], [2.8, 3.2], PINK, [0.4, -0.6]));
  },
  antlers: (b, view) => {
    const x0 = view === "side" ? 1 : 0;
    part(b, (l) => {
      for (const s of [-1, 1]) {
        l.line([x0 + s * 7, -23], [x0 + s * 11, -31], 1.8, HORN[1]);
        l.line([x0 + s * 9, -27], [x0 + s * 14, -29], 1.6, HORN[1]);
        l.line([x0 + s * 10, -29], [x0 + s * 8, -32], 1.4, HORN[2]);
      }
    });
  },
};
