import { type At, type C, type Layer, OUT, SNOWR, hex, part, pick, ramp } from "./brush";
import { BARK, trunk } from "./firs";
import { FLAME, FROM, type Paint, PLANKS, REDS } from "./tones";

// The animals of the background's little scenes, each standing on (0, 0) and facing right.

type Picture = [key: string, paint: Paint, scale?: number];
const RUST = ramp("6a2c14 a04a1e cc6e30 eca05c");
const CREAM = ramp("d8b48c f4dcb8 fff2dc");
const eyes = (l: Layer, x: number, y: number, shut = false) => {
  if (shut) l.box(x - 1, y, x + 1, y, OUT);
  else {
    l.ball([x, y], [1.1, 1.5], [OUT]);
    l.dot(x, y - 1, hex("ffffff"));
  }
};

/** A squirrel: it runs with a nut or without, sits up, or sits under a heap of snow. */
const squirrel =
  (act: "run" | "leap" | "sit" | "snowed", nut = false): Paint =>
  (b) => {
    const up = act === "sit" || act === "snowed";
    part(b, (l) => {
      const [x, y] = up ? [-6, -9] : [-8, -8];
      l.ball([x, y], [3.6, up ? 7 : 5], RUST, FROM, { fuzz: 0.2 });
      l.ball([x - 2, y - (up ? 6 : 4)], [3, 3], RUST, FROM, { fuzz: 0.2 });
    });
    part(b, (l) => {
      if (up) {
        l.ball([0, -5], [4.4, 5], RUST, FROM);
        l.ball([1.6, -4.4], [2.6, 3.8], CREAM, FROM);
        for (const x of [-1, 3]) l.ball([x, -0.8], [2, 1.2], RUST, FROM);
      } else {
        const reach = act === "leap" ? 3 : 0;
        l.ball([0, -4.4], [5.4, 3.4], RUST, FROM);
        l.line([-3, -3], [-5 - reach, -0.6], 1.8, RUST[1]);
        l.line([3, -3], [4 + reach, -0.6], 1.8, RUST[1]);
      }
    });
    const [x, y] = up ? [2, -12.6] : [6, -8];
    part(b, (l) => {
      for (const s of [-2, 1.6]) {
        l.ball([x + s, y - 3.6], [1.5, 1.8], RUST, FROM);
        l.dot(x + s, y - 5.6, RUST[0], 1); // an ear's tuft
      }
      l.ball([x, y], [4.2, 3.8], RUST, FROM);
      l.ball([x + 2, y + 1.6], [2.4, 1.6], CREAM, FROM);
      l.dot(x + 4, y + 0.4, OUT);
    });
    eyes(b, x + 1.4, y - 0.6, act === "snowed");
    if (nut)
      part(b, (l) => {
        l.ball([x + 6, y + 3.4], [1.7, 2.1], ramp("8a5a2c b8803c dcae64"), FROM);
        l.ball([x + 6, y + 1.6], [2, 1], [PLANKS[0]]);
      });
    if (act === "snowed")
      part(b, (l) => {
        l.ball([x, y - 4], [5.4, 3.2], SNOWR, FROM);
        l.ball([x - 0.6, y - 6.6], [3.2, 2.2], SNOWR, FROM);
      });
  };

/** The squirrel's oak: a stout trunk with a hole, a bare crown, and snow on the bough over the hole, or not any more. */
const oak =
  (laden: boolean): Paint =>
  (b) => {
    trunk(7, 40, 6)(b);
    part(b, (l) => {
      const bough = (from: At, to: At, w: number) => {
        l.line(from, to, w, BARK[1]);
        l.line(
          [from[0] + w * 0.25, from[1] - w * 0.25],
          [to[0] + w * 0.25, to[1] - w * 0.25],
          w / 2,
          BARK[2],
        );
      };
      bough([-3, -34], [-17, -50], 4);
      bough([-11, -44], [-22, -45], 2.4);
      bough([2, -34], [6, -56], 4);
      bough([3, -33], [22, -42], 4);
      bough([14, -39], [20, -50], 2.2);
    });
    part(b, (l) => l.ball([0.6, -21], [4.4, 5.4], ramp("120e12 2a1c18")));
    const heap = (x: number, y: number, w: number) =>
      part(b, (l) =>
        l.fill(x - w, y - 5, x + w, y + 1, (p, v) =>
          v > y - 4 * Math.sqrt(Math.max(0, 1 - ((p - x) / w) ** 2))
            ? pick(SNOWR, 0.95 - (v - y + 5) / 12)
            : null,
        ),
      );
    heap(-16, -49, 6);
    heap(6, -55, 4);
    if (laden) heap(20, -43, 7);
  };
/** The snow on its way down. */
const clump: Paint = (b) => {
  part(b, (l) => {
    l.ball([0, -4], [6, 4], SNOWR, FROM);
    l.ball([-1, -7], [3.6, 2.6], SNOWR, FROM);
  });
};

/** A hedgehog `u` times a grown one's size, walking; `lamp`: a lantern on a stick over its nose. */
const hedgehog =
  (u: number, step: number, lamp = false): Paint =>
  (b) => {
    const spikes = ramp("2e2420 54402f 7e6044 b08c60");
    part(b, (l) => {
      for (const x of [-4, 3])
        l.ball([(x + (step ? 1.4 : -0.6)) * u, -0.8 * u], [1.8 * u, 1.2 * u], CREAM, FROM);
      l.ball([6 * u, -4 * u], [4.8 * u, 3.6 * u], CREAM, FROM);
      l.dot(10.4 * u, -4.8 * u, OUT, 1.6);
    });
    part(b, (l) => {
      l.ball([-2 * u, -5.8 * u], [7.4 * u, 6 * u], spikes, FROM, { fuzz: 0.34 });
      for (let k = 0; k < 9; k++)
        l.dot((-5 + (k % 5) * 2) * u, (-9 + Math.floor(k / 5) * 3 + (k % 2)) * u, spikes[3]);
    });
    eyes(b, 7 * u, -5.4 * u);
    b.dot(5.4 * u, -2.6 * u, hex("f4a4a4"), 1.4);
    if (!lamp) return;
    part(b, (l) => {
      l.line([8, -1.6], [15, -14], 1, PLANKS[3]);
      l.box(13.6, -13, 17.6, -12, PLANKS[0]);
      l.fill(14, -12, 17, -7, (x, y) => pick(FLAME, 0.95 - Math.hypot(x - 15.6, y + 9) / 5));
      l.box(13.6, -7, 17.6, -6, PLANKS[0]);
    });
  };

/** A penguin on its bottom, feet up, stars before its eyes. */
const sat =
  (scarf: C): Paint =>
  (b) => {
    const ink = ramp("10141c 232b3a 3a465c");
    part(b, (l) => {
      for (const s of [-1, 1]) l.line([s * 5, -8], [s * 10, -4], 2.6, ink[1]);
      l.ball([0, -6.4], [7.6, 6.4], ink, FROM);
      l.ball([0.6, -5], [5.2, 4.8], SNOWR, FROM);
      l.ball([0, -15], [6, 5.6], ink, FROM);
      for (const s of [-1, 1]) l.ball([s * 2.4 + 0.4, -14.4], [2.7, 3], SNOWR, FROM);
      l.box(-5, -10, 5, -8, scarf);
      l.box(-0.6, -13, 1.6, -12, hex("f5a43a"));
    });
    part(b, (l) => {
      for (const s of [-1, 1]) l.ball([s * 5, -1.6], [2.4, 2.8], ramp("d97a1c f5a43a fdc35a"), FROM);
    });
    for (const s of [-1, 1]) {
      b.line([s * 2.6 - 1, -17], [s * 2.6 + 1, -15], 1, OUT);
      b.line([s * 2.6 - 1, -15], [s * 2.6 + 1, -17], 1, OUT);
    }
  };

/** A mouse in a baker's hat, its arms up under what it carries. */
const mouse =
  (step: number, lifts: boolean): Paint =>
  (b) => {
    const fur = ramp("6a6474 948ea0 c0bac8 e8e4ec");
    part(b, (l) => {
      l.line([-4, -2], [-9, -4 + step], 1.2, hex("e8a4ac"));
      l.ball([0, -4], [4, 4], fur, FROM);
      for (const x of [-2, 2]) l.dot(x + (step ? 1 : 0), -0.6, hex("e8a4ac"), 1.6);
      if (lifts) for (const s of [-1, 1]) l.line([s * 3, -6], [s * 4, -13], 1.6, fur[1]);
    });
    part(b, (l) => {
      for (const s of [-1, 1]) l.ball([s * 3.6, -12], [2.2, 2.2], [hex("e8a4ac"), fur[2]], FROM);
      l.ball([0.6, -9], [4, 3.4], fur, FROM);
      l.dot(4.4, -8.6, hex("e87a8a"), 1.4);
    });
    eyes(b, 2, -9.6);
  };
/** The gingerbread star the mice carry, as wide as the three of them. */
const biscuit: Paint = (b) => {
  part(b, (l) =>
    l.fill(-19, -9, 19, 0, (x, y) =>
      Math.hypot(x / 19, (y + 4.5) / 4.6) > 1 || (y > -1.4 && Math.floor(x / 2.4) % 2)
        ? null
        : pick(ramp("7a4320 a8622e cf8a48 ecb676"), 0.7 - (y + 4) / 14),
    ),
  );
  for (let a = 0; a < 6.3; a += 0.12) b.dot(Math.cos(a) * 14, -5 + Math.sin(a) * 2.4, hex("fffaf0"), 1);
  for (const [x, c] of [
    [-7, "e0483e"],
    [0, "5fb870"],
    [7, "f472b6"],
  ] as const)
    part(b, (l) => l.ball([x, -5], [2, 1.5], [hex(c)]));
};

/** The rescue dog digging, snow flying behind it, its tail up. */
const digger =
  (step: number): Paint =>
  (b) => {
    const [white, red] = [ramp("b8c0d0 dfe4ee f6f8fc ffffff"), ramp("6a3418 9c5426 c87838 e8a468")];
    part(b, (l) => l.line([-13, -15], [-18, -22 + step * 3], 3.4, white[2]));
    part(b, (l) => {
      l.line([-10, -10], [-11, -1], 4, red[1]);
      l.ball([-4, -12], [10, 6], red, FROM, { fuzz: 0.08 });
      l.ball([4, -9], [5, 5], white, FROM, { fuzz: 0.08 });
      l.line([5, -8], [step ? 11 : 6, -1 - step * 2], 3.6, white[2]);
      l.line([3, -8], [step ? 4 : 10, -2 + step], 3.6, white[1]);
    });
    part(b, (l) => {
      l.ball([10, -14], [6.4, 5.4], red, FROM);
      l.ball([13, -11.4], [4.6, 3.2], white, FROM);
      l.ball([6, -14], [2.2, 4.4], red.slice(0, 3), FROM);
      l.ball([16.6, -12.6], [1.6, 1.3], [OUT]);
      l.box(3, -9.6, 8, -8.4, REDS[2]);
    });
    eyes(b, 11.6, -15.4);
  };
/** A heap of snow, or what is left of it with a hole in the middle. */
const heap =
  (dug: boolean): Paint =>
  (b) => {
    part(b, (l) => {
      l.ball([0, -2], [14, dug ? 4 : 8], SNOWR, FROM);
      if (!dug) l.ball([-4, -7], [6, 4], SNOWR, FROM);
      else l.ball([0, -3], [7, 2.4], [hex("1c2438"), hex("2c3650")]);
    });
  };

export const CRITTERS: Picture[] = [
  ["squirrel-nut-0", squirrel("run", true), 1.2],
  ["squirrel-nut-1", squirrel("leap", true), 1.2],
  ["squirrel-run-0", squirrel("run"), 1.2],
  ["squirrel-run-1", squirrel("leap"), 1.2],
  ["squirrel-sit", squirrel("sit"), 1.2],
  ["squirrel-snowed", squirrel("snowed"), 1.2],
  ["oak-0", oak(true), 1.3],
  ["oak-1", oak(false), 1.3],
  ["snowclump", clump, 1.2],
  ...[0, 1].flatMap((step): Picture[] => [
    [`hedgehog-${step}`, hedgehog(1, step, true), 1.3],
    [`hoglet-${step}`, hedgehog(0.7, step), 1.3],
    [`mouse-${step}`, mouse(step, false), 1.2],
    [`mouse-lift-${step}`, mouse(step, true), 1.2],
    [`digger-${step}`, digger(step), 1.3],
    [`snowheap-${step}`, heap(step === 1), 1.3],
  ]),
  ["skater-sat", sat(REDS[2])],
  ["bigbiscuit", biscuit, 1.2],
];
