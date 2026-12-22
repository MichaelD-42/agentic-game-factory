import { BARK, EMBER, GLIMMER, ROSE, VIOLET, runestone, treehouse, trunk, wishwell } from "./firs";
import { type C, OUT, SNOWR, hex, part, pick, ramp, shade } from "./brush";
import { FROM, GREENS, type Paint, TIN, capped, looks, moved } from "./tones";

// What stands about in the enchanted forest, its foot at (0, 0). A key's last digit is its look, `~n` a frame of its move.

const FROND = ramp("1c4438 2f6a4c 4f9460 8cc48a");

/** Three mushrooms whose caps glow. */
const glowcaps =
  (cap: C[]): Paint =>
  (b) => {
    for (const [x, tall, r] of [
      [7, 11, 5],
      [-7, 14, 6],
      [0, 21, 8],
    ]) {
      part(b, (l) =>
        l.fill(x - 2, -tall, x + 2, 0, (p) => pick(ramp("8fa2c8 c8d4ec f4f8ff"), 0.6 + (p - x) / 5)),
      );
      part(b, (l) => {
        l.fill(x - r, -tall - r, x + r, -tall + 2, (p, y) => {
          const d = Math.hypot((p - x) / r, (y + tall - 1) / r);
          if (d > 1) return null;
          return y > -tall ? cap[3] : pick(cap, 0.85 - d * 0.55 + (p - x) / r / 5);
        });
        for (const [u, v] of [
          [-0.45, -0.45],
          [0.2, -0.7],
          [0.55, -0.25],
        ])
          l.dot(x + u * r, -tall + v * r, cap[3], 1.6);
      });
    }
    capped(b, -11, 11, 0, 1.6);
  };

/** A ring of small mushrooms round a patch where the snow has melted: flat, he walks through it. */
const fairyring: Paint = (b) => {
  b.fill(-20, -15, 20, 1, (x, y) => {
    const d = Math.hypot(x / 18, (y + 7) / 7) + Math.sin(x * 1.1 + y) * 0.05;
    return d < 1 ? pick(ramp("5f7fae 4a7a7c 3f7358"), 1.05 - d) : null;
  });
  for (let k = 0; k < 11; k++) {
    const a = (k * Math.PI * 2) / 11 + 0.2;
    const [x, y] = [Math.cos(a) * 18, Math.sin(a) * 7 - 6];
    const cap = [GLIMMER, VIOLET, ROSE][k % 3];
    part(b, (l) => {
      l.box(x - 0.6, y - 3, x + 0.6, y, hex("e6eefc"));
      l.ball([x, y - 3.4], [2.6, 1.9], cap, FROM);
    });
  }
};

/** Roots arching out of the snow and back into it. */
const roots =
  (arches: number[][]): Paint =>
  (b) => {
    for (const [x, half, tall] of arches)
      part(b, (l) => {
        for (let a = 0; a <= Math.PI; a += 0.04) {
          const [p, q] = [x - Math.cos(a) * half, -Math.sin(a) * tall];
          l.ball([p, q - 1], [2.9 - Math.sin(a) * 0.7, 2.6], BARK, FROM);
        }
        for (let a = 0.9; a < 2.1; a += 0.05)
          l.dot(x - Math.cos(a) * half, -Math.sin(a) * tall - 3.6, pick(SNOWR, 0.9), 1.8);
      });
    capped(b, -16, 16, 0, 1.4);
  };

/** A crooked branch in the snow with lanterns hung on it, swaying. */
const branch =
  (side: number): Paint =>
  (b) => {
    part(b, (l) => {
      l.line([0, 0], [-2, -18], 4, BARK[2]);
      l.line([-2, -18], [3, -36], 3.4, BARK[2]);
      l.line([3, -36], [16, -42], 2.6, BARK[3]);
      l.line([0, -27], [-14, -34], 2.4, BARK[3]);
      l.line([1, -1], [-1, -18], 1.2, BARK[4]);
    });
    part(
      b,
      (l) => {
        capped(l, -13, -5, -32, 1.4);
        capped(l, 7, 15, -41, 1.4);
      },
      null,
    );
    for (const [x, y, glow] of [
      [-13, -32, GLIMMER],
      [14, -40, EMBER],
      [6, -36, ROSE],
    ] as [number, number, C[]][]) {
      const foot = x + side * 1.6;
      b.line([x, y], [foot, y + 6], 0.8, OUT);
      part(b, (l) => {
        l.ball([foot, y + 10], [3.2, 4], glow, [0, 0.2]);
        l.box(foot - 2.4, y + 5.6, foot + 2.4, y + 6.6, TIN[1]);
        l.box(foot - 2, y + 13.4, foot + 2, y + 14.4, TIN[1]);
      });
    }
    capped(b, -5, 5, 0, 1.6);
    shade(b, 0, 0, 9);
  };

/** An old stump with candles burnt down on it, their flames flickering. */
const candlestump =
  (side: number): Paint =>
  (b) => {
    trunk(7, 12, 4)(b);
    part(b, (l) => l.ball([0, -12], [7.4, 2.8], ramp("b98a58 dcb27c f0d4a4"), FROM));
    for (const [x, tall] of [
      [-4, 6],
      [4, 5],
      [0, 10],
    ]) {
      part(b, (l) =>
        l.fill(x - 1.6, -12 - tall, x + 1.6, -11, (p) =>
          pick(ramp("c8b4c0 f0e4ec ffffff"), 0.6 + (p - x) / 4),
        ),
      );
      b.ball([x + side * 0.7, -14.6 - tall], [1.4, 2.6], EMBER, [0, 0.6]);
    }
    capped(b, -9, 9, 0, 1.8);
    shade(b, 0, 0, 13);
  };

/** Ferns bent under the snow: fronds arching out, leaflets down either side. */
const fern =
  (tone: C[]): Paint =>
  (b) => {
    for (const [way, long, high] of [
      [-0.5, 9, 19],
      [0.5, 9, 18],
      [-1, 17, 15],
      [1, 17, 14],
      [-1, 14, 8],
      [1, 14, 7],
    ])
      part(b, (l) => {
        for (let k = 0; k <= 11; k++) {
          const t = k / 11;
          const [x, y] = [way * long * t, -high * Math.sin(t * 2.2) * 1.15];
          const leaf = 3.6 * (1 - t * 0.75);
          l.line([x, y], [x - way * leaf * 0.3, y - leaf], 1.2, pick(tone, 0.85 - t * 0.2));
          l.line([x, y], [x + way * leaf * 0.5, y + leaf * 0.8], 1.2, pick(tone, 0.4));
          l.dot(x, y, tone[1], 1.4);
        }
      });
    for (const [x, y] of [
      [-9, -16],
      [9, -15],
      [0, -15],
    ])
      b.ball([x, y], [3.4, 1.5], SNOWR, FROM);
    capped(b, -7, 7, 0, 2);
  };

/** A hollow log with a pair of eyes in it that blink. */
const hollow =
  (shut: boolean): Paint =>
  (b) => {
    part(b, (l) => {
      l.fill(-18, -15, 18, 0, (x, y) =>
        Math.sin(y * 1.3 + Math.sin(x * 0.3)) > 0.86 ? BARK[0] : pick(BARK, 0.75 + y / 40 - x / 90),
      );
      l.ball([-18, -7.5], [6, 7.6], ramp("a97c5c d0a57c f0d0a4"), FROM);
      l.ball([-18, -7.5], [4.4, 6], [hex("140e1c"), hex("20162a")]);
      l.ball([4, -13], [8, 2.4], GREENS, FROM, { fuzz: 0.2 });
      capped(l, -14, 17, -14, 2.4);
    });
    for (const x of [-20, -16.6])
      if (shut) b.box(x - 0.6, -7, x + 0.8, -7, GLIMMER[1]);
      else {
        b.ball([x, -7.6], [1.5, 2], [GLIMMER[2], GLIMMER[3]]);
        b.dot(x, -7.6, OUT);
      }
    capped(b, -14, 18, 0, 1.6);
    shade(b, 0, 0, 22);
  };

/** Two toadstool stools at a toadstool table, for whoever lives behind the doors. */
const picnic: Paint = (b) => {
  const red = ramp("7a2430 b03a40 d8605a f4a088");
  for (const [x, tall, r] of [
    [-13, 5, 5],
    [13, 5, 5],
    [0, 9, 9],
  ]) {
    part(b, (l) => l.fill(x - r * 0.3, -tall, x + r * 0.3, 0, () => hex("e6dcd0")));
    part(b, (l) => l.ball([x, -tall - 1], [r, r * 0.42], red, FROM));
    for (const u of [-0.5, 0.1, 0.55]) b.dot(x + u * r, -tall - 1.6 + Math.abs(u), hex("fff6ee"), 1.4);
  }
  part(b, (l) => l.ball([0, -11.6], [3.4, 1.4], TIN, FROM)); // a plate
  capped(b, -15, 15, 0, 1.2);
};

export const FOREST: [string, Paint][] = [
  ...looks("treehouse", [
    treehouse(ramp("6a1f2c a03440 d0605a"), EMBER),
    treehouse(ramp("1c4460 2c6c8c 5aa0b8"), EMBER),
    treehouse(ramp("3c2c6a 5c4a9c 9080cc"), GLIMMER),
  ]),
  ...looks("glowcaps", [glowcaps(GLIMMER), glowcaps(VIOLET), glowcaps(ROSE)]),
  ["fairyring", fairyring],
  ...looks("roots", [
    roots([
      [-6, 10, 13],
      [9, 8, 8],
    ]),
    roots([
      [8, 9, 15],
      [-9, 7, 7],
      [-1, 5, 4],
    ]),
  ]),
  ...moved("branch", branch),
  ...moved("candlestump", candlestump),
  ...looks("fern", [fern(FROND), fern(ramp("3a3c6c 5c62a0 8c98d0 c8d0f4"))]),
  ["wishwell", wishwell],
  ["hollow", hollow(false)],
  ["hollow~1", hollow(false)],
  ["hollow~2", hollow(true)],
  ...looks("runestone", [runestone(GLIMMER), runestone(ROSE)]),
  ["picnic", picnic],
];
