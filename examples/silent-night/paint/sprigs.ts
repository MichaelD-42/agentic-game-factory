import { type Layer, OUT, PINK, hex, part } from "./brush";
import { fir } from "./things";
import { FROM, type Paint, TIN } from "./tones";

// The enchanted forest's own grumps: the sneaky fir, asleep and awake, and the little ones of its marches.

type Picture = [key: string, paint: Paint, scale?: number];
type Mood = "shut" | "peek" | "startled" | "cross" | "happy";

/** Two boots on tiptoe under a fir `u` times a little one's size, one lifted. */
const toes = (l: Layer, u: number, frame: number) => {
  for (const s of [-1, 1]) {
    const up = (frame === 1) === s > 0 ? 1.6 * u : 0;
    l.box(s * 2.6 * u - 0.8 * u, -4 * u - up, s * 2.6 * u + 0.6 * u, -1.6 * u - up, hex("5a3a24"));
    l.ball([s * 2.6 * u + 0.5 * u, -1.2 * u - up], [1.9 * u, 1.3 * u], TIN, FROM);
  }
};

/** Eyes `u` times a little one's, their middle at `y`, and what the mouth does. */
const face = (b: Layer, y: number, u: number, mood: Mood) => {
  if (mood === "shut") return;
  for (const s of [-1, 1]) {
    const x = s * 2.5 * u;
    if (mood === "happy") {
      for (const [dx, dy] of [
        [-1.2, 0.6],
        [0, -0.4],
        [1.2, 0.6],
      ])
        b.dot(x + dx * u, y + dy * u, OUT, Math.max(1, u));
      continue;
    }
    const wide = mood === "startled" ? 1.35 : 1;
    b.ball([x, y], [2 * u * wide, 1.8 * u * wide], [OUT]);
    b.ball([x, y], [1.5 * u * wide, 1.4 * u * wide], [hex("fff6d6"), hex("ffffff")]);
    b.dot(x - 0.4 * u, y - 0.2 * u, OUT, Math.max(1, 1.1 * u));
    if (mood === "cross")
      b.line([x + s * 2.2 * u, y - 2.6 * u], [x - s * 1.4 * u, y - 1.2 * u], Math.max(1, u), OUT);
  }
  if (mood === "happy")
    for (let x = -1.6; x <= 1.6; x += 0.4)
      b.dot(x * u, y + (3.4 - x * x * 0.4) * u, OUT, Math.max(1, 0.8 * u));
  if (mood === "cross")
    for (let x = -1.8; x <= 1.8; x += 0.4)
      b.dot(x * u, y + (2.9 + x * x * 0.25) * u, OUT, Math.max(1, 0.8 * u));
  if (mood === "startled") b.ball([0, y + 3.8 * u], [1.1 * u, 1.3 * u], [OUT]);
};

/** A fir `h` px tall: planted while it naps, on its toes once awake, pink and with its arms up when calmed. */
const walker =
  (h: number, u: number, mood: Mood, frame = 0): Paint =>
  (b) => {
    const planted = mood === "shut" || mood === "peek";
    const calm = mood === "happy";
    if (!planted) part(b, (l) => toes(l, u, frame));
    const foot = planted ? 0 : -3 * u - frame * 0.6;
    if (mood === "cross" || calm)
      part(b, (l) => {
        for (const s of [-1, 1])
          l.line(
            [s * h * 0.17, foot - h * 0.3],
            [s * h * 0.36, foot - h * (calm ? 0.56 : 0.34 + (frame ? s : -s) * 0.04)],
            1.6 * u,
            hex(calm ? "e060a6" : "7a4e34"),
          );
      });
    fir(b, 0, foot, h, {
      snow: 0.42,
      ground: planted,
      lean: planted ? 0 : frame ? 1.4 * u : -1.4 * u,
      ...(calm && { needles: PINK }),
    });
    face(b, foot - h * 0.36, u, mood);
  };

export const SPRIGS: Picture[] = [
  ...[0, 1].flatMap((frame): Picture[] => [
    [`sneaky-${frame}`, walker(40, 1.7, "cross", frame)],
    [`sneaky-${frame}-calm`, walker(40, 1.7, "happy", frame)],
  ]),
  ["sneaky-2", walker(40, 1.7, "shut")],
  ["sneaky-3", walker(40, 1.7, "peek")],
  ["sneaky-4", walker(40, 1.7, "startled")],
  ...[19, 21, 23].flatMap((h, k) =>
    [0, 1].flatMap((frame): Picture[] => [
      [`sprig-${k}-${frame}`, walker(h, 1, "cross", frame)],
      [`sprig-${k}-${frame}-calm`, walker(h, 1, "happy", frame)],
    ]),
  ),
];
