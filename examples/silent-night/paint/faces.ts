import { type At, type C, Layer, OUT, hex, part, pick, ramp, view } from "./brush";

// What a night's boss's face does, and how he stands: shared by the officers and the beasts.

export type Face = "grumpy" | "blink" | "chomp" | "dizzy" | "calm";
/** `legs`: both down, the left up, the right up; `lean`: px his head is ahead of his feet. */
export type Stance = { face?: Face; legs?: number; lean?: number };
export const FROM = [0.4, -0.7] as const;
export const PINK = ramp("8a2a60 c8508e f472b6 fbaad2 ffd8ec");
const AMBER = ramp("d9692f f59e42 fdd36a fff3b0");

type Eyes = { gap: number; r: number; face: Face; iris?: C[]; ring?: boolean };
/** A pair of eyes `gap` px either side of (x, y), `r` px big, in a dark ring where fur needs one. */
export function glare(l: Layer, [x, y]: At, { gap, r, face, iris = AMBER, ring = true }: Eyes) {
  for (const s of [-1, 1]) {
    const ex = x + s * gap;
    if (face === "calm") arc(l, [ex, y], r, -1);
    else if (face === "blink") l.box(ex - r, y, ex + r - 1, y + 1, OUT);
    else {
      if (ring) l.ball([ex, y], [r + 1, r + 1], [OUT]);
      l.ball([ex, y], [r, r], iris, [0, 0]);
      if (face === "dizzy") {
        l.ball([ex, y], [r * 0.7, r * 0.7], [OUT]);
        l.ball([ex + 0.6, y], [r * 0.4, r * 0.4], [iris[2]]);
      } else {
        l.box(ex - 1, y - 1, ex + 0.6, y + r * 0.6, OUT);
        l.dot(ex, y - 1, hex("ffffff"));
      }
    }
    if (face !== "calm" && face !== "dizzy")
      for (let k = 0; k < r * 2.6; k += 0.5) {
        const v = y - r * 0.5 - k * 0.45;
        l.line([ex + s * (k - r * 1.1), v - 2.6], [ex + s * (k - r * 1.1), v], 1, OUT); // his brow
      }
  }
}

/** A line curved up (-1) or down (1). */
export const arc = (l: Layer, [x, y]: At, half: number, way: number, tone: C = OUT) => {
  for (let a = -half; a <= half; a += 0.4)
    l.dot(x + a, y + way * (1 - (a / half) ** 2) * half * 0.55, tone, 1.4);
};

/** A beast's mouth `half` px to either side of (x, y). */
export function maw(l: Layer, [x, y]: At, half: number, face: Face) {
  if (face === "calm") return arc(l, [x, y], half * 0.8, 1);
  if (face === "dizzy") {
    for (let a = -half; a <= half; a += 0.4) l.dot(x + a, y + Math.sin(a * 0.9) * 1.6, OUT, 1.4);
    return;
  }
  const open = face === "chomp" ? 5.4 : 2.2;
  l.fill(x - half, y - 6, x + half, y + 6, (p, v) => {
    const u = Math.abs(p - x) / half;
    if (u > 1) return null;
    const up = y - 2 + u * u * 3;
    const low = up + open * 2 * (1 - u ** 3) ** 0.5;
    if (v < up || v > low) return null;
    if (Math.abs(Math.abs(p - x) - half * 0.55) < 1.6 && v < up + open) return hex("f8f4e0");
    return v > low - 1.4 ? OUT : hex("8a2432");
  });
}

/** `paint` sheared so its top is `by` px aside, its feet where they stand. */
export const leaning = (paint: (l: Layer) => void, by: number) => (b: Layer) => {
  if (by === 0) return paint(b);
  const l = new Layer();
  paint(l);
  l.px.forEach((c, i) => {
    if (c < 0) return;
    const y = Math.floor(i / view.w);
    b.dev((i % view.w) + Math.round((by * Math.max(0, view.oy * view.z - y)) / 60), y, c);
  });
};

/** Two feet or boots `gap` px aside, one lifted as he marches. */
export function feet(b: Layer, gap: number, tone: C[], legs: number, [w, h]: At) {
  part(b, (l) => {
    for (const s of [-1, 1]) {
      const up = legs === (s < 0 ? 1 : 2) ? 3 : 0;
      l.box(s * gap - w * 0.6, -h - 3, s * gap + w * 0.6, -h * 0.5 - up, tone[1]);
      l.ball([s * gap + 0.6, -h * 0.5 - up], [w, h * 0.55], tone, FROM);
    }
  });
}

/** One colour of a coat, pink once he smiles. */
export const coloured = (face: Face, tone: C[]) => (face === "calm" ? PINK : tone);
export const lit = (tone: C[], x: number, half: number) => pick(tone, 0.6 + x / half / 3);
