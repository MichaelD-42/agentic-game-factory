import { type At, type Layer, RED, SNOWR, hex, part, pick, ramp } from "./brush";
import { FROM, lit } from "./faces";

// The baby yeti who moves into the hut, and the bobble hat it shares with the big one.

export const FUR = ramp("6f86b4 a3b7d8 cfdcee eef4fb ffffff");
export const SKIN = ramp("2c4a86 4a74b8 78a4dc b0d0f4");
const WOOL = ramp("7a1a20 b02c34 d84a4c f08a80");

/** A knitted bobble hat `half` px wide pulled over the ears, its brim's middle at (x, y). */
export const woolly = (b: Layer, [x, y]: At, half: number) => {
  part(b, (l) =>
    l.fill(x - half, y - half * 1.05, x + half, y, (p, v) => {
      if (Math.hypot((p - x) / half, (v - y) / half) > 1) return null;
      const row = Math.floor((y - v) / (half * 0.24));
      return pick(row % 2 ? SNOWR : WOOL, 0.72 + (p - x) / half / 4 - ((p + v + 90) % 3 < 1 ? 0.2 : 0));
    }),
  );
  part(b, (l) =>
    l.fill(x - half * 1.1, y - 3, x + half * 1.1, y + 3.6, (p, v) =>
      Math.abs(p - x) > half * 1.1 - Math.abs(v - y) * 0.4
        ? null
        : (p + 90) % 3 < 0.9
          ? WOOL[0]
          : lit(WOOL, p - x, half),
    ),
  );
  part(b, (l) =>
    l.ball([x, y - half * 1.12], [half * 0.32, half * 0.3], [...SNOWR.slice(1), RED[4]].slice(0, 4), FROM, {
      fuzz: 0.28,
    }),
  );
};

/** The baby yeti in a bobble hat too big for it, sitting; `turn`: quarters of a roll; `peek`: the hat has slipped over its eyes. */
export const babyYeti =
  ({ turn = 0, peek = false } = {}) =>
  (b: Layer) => {
    if (turn > 0) return rolled(b, turn);
    part(b, (l) => {
      for (const s of [-1, 1]) l.ball([s * 7, -2.6], [4, 2.8], SKIN, FROM);
      l.ball([0, -9], [11, 8.6], FUR, FROM, { fuzz: 0.14 });
      l.ball([0, -8], [6, 5], [FUR[3], FUR[4]], FROM);
      for (const s of [-1, 1]) l.ball([s * 10, -9], [3.2, 4], FUR, FROM, { fuzz: 0.2 });
    });
    part(b, (l) => {
      l.ball([0, -21], [11.5, 9.4], FUR, FROM, { fuzz: 0.14 });
      l.ball([0, -19.4], [8.4, 6.4], SKIN, FROM);
      for (const s of [-1, 1]) {
        l.ball([s * 3.8, -20.4], [2.1, 2.4], [hex("10141c")]);
        l.dot(s * 3.8, -22, hex("ffffff"), 1.2);
        l.dot(s * 6.4, -17, hex("f8a0c8"), 1.8);
      }
      l.ball([0, -17.8], [1.4, 1], [SKIN[0]]);
      for (let k = -2; k <= 2; k += 0.4) l.dot(k, -15 - k * k * 0.3, hex("10141c"));
    });
    woolly(b, [0.6, peek ? -21.5 : -25], 11.5);
  };

/** Head over heels: a ball of fur, its feet and its hat going round. */
const rolled = (b: Layer, turn: number) => {
  const a = (turn * Math.PI) / 2;
  const at = (r: number, off: number): At => [Math.sin(a + off) * r, -12 - Math.cos(a + off) * r];
  part(b, (l) => {
    for (const s of [-0.5, 0.5]) l.ball(at(12, Math.PI + s), [3.6, 3.6], SKIN, FROM);
  });
  part(b, (l) => l.ball([0, -12], [12, 11.4], FUR, FROM, { fuzz: 0.14 }));
  if (turn !== 2)
    part(b, (l) => {
      const [x, y] = at(4, 0);
      l.ball([x, y], [5, 5], SKIN, FROM);
      for (const s of [-1, 1]) l.dot(x + 0.6, y + s * 2, hex("10141c"), 2);
    });
  part(b, (l) => {
    l.ball(at(11, 0), [6.4, 6.4], WOOL, FROM);
    l.ball(at(17, 0), [3.2, 3.2], SNOWR, FROM, { fuzz: 0.2 });
  });
};
