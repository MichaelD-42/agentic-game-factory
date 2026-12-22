import { type C, GOLD, INK, type Layer, OUT, SNOWR, hex, part, pick, ramp } from "./brush";
import { FROM, PINK, type Stance, coloured, feet, glare, lit } from "./faces";

// The Nutcracker General and the Clockwork Colonel at the night's size, 66 px tall, their boots on y 0.

type Officer = Stance & {
  coat: C[];
  plume: C[];
  key?: "flat" | "edge";
  cannon?: boolean;
  spark?: boolean;
  puff?: number;
  wave?: number;
};
const SKIN = ramp("c8845e e8a87c fccfa8 ffe4c8");
const TIN = ramp("2e343e 4d5a72 7a8aa8 aebcd4 e6edf4");
const IVORY = ramp("a9a088 d9d0b4 f8f4e0 ffffff");

function body(b: Layer, { coat, face = "grumpy" }: Officer) {
  const cloth = coloured(face, coat);
  part(b, (l) => {
    l.fill(-13, -12, 13, -5, (x) =>
      Math.abs(x) < 1 ? null : pick(face === "calm" ? PINK : SNOWR, 0.75 + x / 40),
    );
    l.fill(-15, -31, 15, -11, (x, y) => (Math.abs(x) < 13 + (y + 31) * 0.06 ? lit(cloth, x, 15) : null));
    l.box(-14, -15, 13, -13, hex("eef4f8"));
    l.box(-2, -16, 1, -12, GOLD[3]);
    for (const y of [-28, -24, -20])
      for (const s of [-1, 1]) l.line([0, y], [s * 8, y - 1.5], 1.4, GOLD[s < 0 ? 3 : 2]);
  });
}

function arms(b: Layer, { coat, face = "grumpy", wave, cannon }: Officer) {
  const cloth = coloured(face, coat);
  for (const s of [-1, 1]) {
    const waves = s > 0 && wave !== undefined;
    const hand = waves
      ? ([22 + wave * 3, -42] as const)
      : s > 0 && cannon
        ? ([19, -19] as const)
        : ([s * 18, -13] as const);
    part(b, (l) => {
      l.line([s * 15, -28], hand, 6, cloth[s > 0 ? 3 : 1]);
      l.ball(hand, [3.6, 3.6], SKIN, FROM);
    });
    part(b, (l) => {
      l.ball([s * 15, -30], [6, 3.4], GOLD, FROM);
      for (const k of [-4, -1, 2, 5]) l.box(s * 15 + k, -28, s * 15 + k, -25, GOLD[2]);
    });
  }
}

/** The jaw he snaps, or his smile. */
function jaw(l: Layer, face: Stance["face"]) {
  if (face === "calm") {
    for (let a = -5; a <= 5; a += 0.4) l.dot(a, -33 - (a * a) / 12, OUT, 1.4);
    return;
  }
  const drop = face === "chomp" ? 5 : 1;
  l.box(-8, -37, 7, -31 + drop - 1, OUT);
  if (drop > 1) l.box(-6, -33, 5, -30, hex("8a2432"));
  for (let k = -7; k < 7; k += 3) {
    l.fill(k, -36, k + 1.6, -34, (_, y) => pick(IVORY, 0.9 + (y + 34) / 8));
    l.fill(k, -33 + drop, k + 1.6, -31 + drop - 1, (_, y) => pick(IVORY, 0.7 - (y + 30) / 20));
  }
}

function face(b: Layer, { face: look = "grumpy" }: Officer) {
  part(b, (l) => {
    l.fill(-13, -51, 12, -31, (x, y) =>
      Math.abs(x + 0.5) > 12.5 - Math.max(0, y + 34) ? null : pick(SKIN, 0.62 + x / 40),
    );
    for (const s of [-1, 1]) l.ball([s * 9, -41], [2.6, 1.9], [hex(look === "calm" ? "f472b6" : "e0806a")]);
    glare(l, [0, -45.5], { gap: 6, r: 2.8, face: look, iris: ramp("e8e4d0 ffffff"), ring: look === "dizzy" });
    jaw(l, look);
  });
  part(b, (l) => {
    for (let k = 0; k < 14; k += 0.5) {
      const y = -39 + Math.sin(k / 4) * 1.4 - Math.max(0, k - 8) ** 1.4 * 0.35;
      for (const s of [-1, 1])
        l.line([s * k, y - 1.8], [s * k, y + 1.8 - k * 0.06], 1, SNOWR[Math.floor(k) % 4 === 3 ? 1 : 3]);
    }
  });
  part(b, (l) => l.ball([0, -42], [2.6, 2.6], ramp("a84a34 d9704e f0a07c"), FROM));
}

function shako(b: Layer, { plume, face: look = "grumpy" }: Officer) {
  const felt = coloured(look, INK);
  part(b, (l) => l.ball([0, -70], [4, 5], coloured(look, plume), FROM, { fuzz: 0.2 }));
  part(b, (l) => {
    l.fill(-13, -67, 13, -52, (x, y) =>
      Math.abs(x) < 11 - (y + 52) * 0.1 ? pick(felt, 0.45 + x / 30) : null,
    );
    l.box(-12, -67, 11, -66, GOLD[3]);
    l.box(-11, -54, 10, -53, GOLD[2]);
    l.fill(-5, -64, 5, -55, (x, y) =>
      Math.abs(x) + Math.abs(y + 60) * 0.8 < 5 ? pick(GOLD, 0.75 + x / 14) : null,
    );
    l.ball([0, -60], [1.6, 1.6], ramp("7a1f2a c8423b ff8a7a"));
  });
  part(b, (l) => l.fill(-16, -53, 16, -50, (x) => (Math.abs(x) < 15 ? pick(felt, 0.8 + x / 60) : null)));
}

/** The key in the Colonel's back, turning as he winds down. */
function windUp(b: Layer, key: "flat" | "edge") {
  part(b, (l) => {
    l.line([-14, -22], [-22, -22], 3, GOLD[2]);
    if (key === "edge") return l.box(-26, -28, -24, -16, GOLD[3]);
    for (const y of [-27, -17]) {
      l.ball([-26, y], [4.6, 4.6], GOLD, FROM);
      l.ball([-26, y], [1.9, 1.9], [OUT]);
    }
  });
}

function popgun(b: Layer, { spark, puff }: Officer) {
  part(b, (l) => {
    l.fill(8, -23, 32, -15, (x, y) =>
      x > 28 || Math.abs(y + 19) < 3.4 ? pick(TIN, 0.75 - (y + 23) / 12) : null,
    );
    l.box(14, -23, 15, -15, GOLD[2]);
    l.ball([12, -14], [4, 4], ramp("4a2f1e 8f6240 b98a58"), FROM);
  });
  if (spark)
    for (const [x, y] of [
      [9, -26],
      [11, -28],
      [7, -28],
      [9, -30],
    ])
      b.dot(x, y, hex(y < -27 ? "fff3b0" : "f59e42"), 2);
  if (puff !== undefined) b.ball([37 + puff * 2, -19], [3.6 + puff, 3.6 + puff], SNOWR, FROM);
}

export function officer(b: Layer, o: Officer) {
  if (o.key) windUp(b, o.key);
  feet(b, 6, o.face === "calm" ? PINK : ramp("0d1119 1c2230 3a465c 5a6a84"), o.legs ?? 0, [5.6, 7]);
  body(b, o);
  arms(b, o);
  if (o.cannon) popgun(b, o);
  face(b, o);
  shako(b, o);
}
