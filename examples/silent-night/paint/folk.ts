import { type At, type Layer, OUT, RED, SNOWR, hex, part, pick, ramp } from "./brush";
import { FROM, GREENS, PLANKS, type Paint, SILK, TIN, boards, capped } from "./tones";

// The people and toys of the background's little scenes, each standing on (0, 0).

type Picture = [key: string, paint: Paint, scale?: number];
const SKIN = ramp("c88a62 eab48c fbd4b0");
const COATS = [ramp("24506a 34789a 58a4c4"), ramp("5a2f7a 7e4aa4 a878cc")];
const CAPS = [RED, GREENS];

const face = (l: Layer, [x, y]: At, look: number, happy: boolean) => {
  for (const s of [-2, 2]) {
    if (happy) l.box(x + s + look - 0.6, y - 0.6, x + s + look + 0.4, y - 0.6, OUT);
    else l.box(x + s + look - 0.4, y - 1, x + s + look - 0.2, y, OUT);
  }
  l.box(x - 1 + look, y + 2.4, x + 1 + look, y + 2.4, hex("a83048"));
};
const head = (b: Layer, k: number, [x, y]: At, look = 0, happy = false) => {
  part(b, (l) => {
    l.ball([x, y], [5.6, 5], SKIN, FROM);
    l.fill(x - 6, y - 7, x + 6, y - 3, (p, v) =>
      Math.hypot((p - x) / 6.6, (v - y + 2.5) / 5) > 1 ? null : pick(CAPS[k], 0.8 - (p - x + 6) / 16),
    );
    l.box(x - 6, y - 3, x + 6, y - 2, SNOWR[3]);
    l.ball([x, y - 8], [1.8, 1.8], SNOWR, FROM);
  });
  face(b, [x, y], look, happy);
};

/** A child leaning into the rope of a sled as it walks right. */
const puller =
  (k: number, step: number): Paint =>
  (b) => {
    part(b, (l) => {
      l.line([-1, -4], [step ? -5 : -1, 0], 2.6, hex("2c3650"));
      l.line([1, -4], [step ? 4 : 1, 0], 2.6, hex("3a4a6a"));
      l.line([-1, -9], [-7, -7], 2.4, COATS[k][1]);
      l.ball([-7.6, -7], [1.6, 1.6], SKIN);
    });
    part(b, (l) =>
      l.fill(-5, -11, 6, -3, (x, y) =>
        Math.abs(x - (-7 - y) * 0.3) < 4.6 ? pick(COATS[k], 0.7 - x / 15) : null,
      ),
    );
    head(b, k, [2.4, -15], 1);
  };
export const kidsled: Paint = (b) => {
  part(b, (l) => {
    l.line([-12, -1], [13, -1], 1.6, TIN[3]);
    l.line([13, -1], [16, -6], 1.6, TIN[3]);
    for (const x of [-8, 7]) l.line([x, -1], [x, -5], 1.4, PLANKS[1]);
    l.fill(-12, -7, 13, -4, (x) => pick(PLANKS, 0.7 - x / 40));
  });
};
/** A child on a sled, arms up on the ride. */
const rider =
  (k: number, up: boolean): Paint =>
  (b) => {
    kidsled(b);
    part(b, (l) => {
      l.line([0, -8], [8, -8], 3.2, hex("3a4a6a"));
      l.ball([9, -9], [2, 2.4], [hex("2c3650"), hex("3a4a6a")]);
    });
    for (const s of [-1, 1])
      part(b, (l) => {
        const y = up ? -22 : -11;
        l.line([-2 + s * 4, -14], [-2 + s * 7, y], 2.4, COATS[k][1]);
        l.ball([-2 + s * 7.4, y], [1.6, 1.6], SKIN);
      });
    part(b, (l) => l.fill(-7, -17, 3, -7, (x) => pick(COATS[k], 0.75 - (x + 7) / 16)));
    head(b, k, [-2, -21], 0, up);
  };

/** A garden shed with a lit window, and the cat behind it looking to `look`, or with its paw at the pane. */
const catHouse =
  (look: number, paw = false): Paint =>
  (b) => {
    part(b, (l) => {
      boards(l, [-15, -24, 15, 0], ramp("5a2420 7c332c a04a3e c26a58"));
      l.box(-15, -24, -14, 0, SNOWR[2]);
      l.box(14, -24, 15, 0, SNOWR[2]);
    });
    part(b, (l) => {
      l.fill(-9, -20, 9, -6, (x, y) => pick(ramp("d98a2c f5b850 fdd98a"), 0.8 - Math.hypot(x, y + 13) / 22));
    });
    part(b, (l) => {
      const fur = ramp("4a4e5e 6e748a 9aa2b8");
      l.ball([look, -8], [5, 4], fur, FROM);
      l.ball([look * 2, -13], [4.4, 3.8], fur, FROM);
      for (const s of [-1, 1])
        l.fill(look * 2 + s * 3 - 1.4, -18.6, look * 2 + s * 3 + 1.4, -15, (x, y) =>
          Math.abs(x - look * 2 - s * 3) < (y + 19) * 0.5 ? fur[1] : null,
        );
      if (paw) l.line([look + 3, -8], [look + 6, -14], 2.2, fur[2]);
    });
    for (const s of [-1, 1]) b.box(look * 2.6 + s * 1.8 - 0.4, -14, look * 2.6 + s * 1.8, -13, OUT);
    b.dot(look * 2.6, -12, hex("f4a4a4"));
    part(b, (l) => {
      l.box(-10, -21, 10, -20, SNOWR[3]);
      l.box(-10, -6, 10, -5, SNOWR[3]);
      for (const x of [-10, 9]) l.box(x, -21, x + 1, -5, SNOWR[3]);
    });
    part(b, (l) =>
      l.fill(-19, -36, 19, -23, (x, y) =>
        Math.abs(x) > 5 + (y + 36) * 1.1 ? null : pick(SNOWR, 0.95 - (y + 36) / 26 - Math.abs(x) / 90),
      ),
    );
    capped(b, -9, 9, -5, 1);
  };

/** The candy floss stall: a tin drum under a striped shade. */
const flossStall: Paint = (b) => {
  part(b, (l) => {
    for (const x of [-15, 14]) l.box(x, -34, x + 1, 0, PLANKS[2]);
  });
  part(b, (l) => l.ball([0, -15], [11, 5], TIN, FROM));
  part(b, (l) => l.ball([0, -17], [6, 3], SILK, FROM));
  part(b, (l) => {
    boards(l, [-16, -13, 16, 0], ramp("8a3a64 b45684 d880a8 f4b0cc"));
    l.box(-17, -14, 17, -13, SNOWR[4]);
  });
  part(b, (l) => {
    l.fill(-19, -41, 19, -29, (x, y) => {
      const k = Math.floor((x + 40) / 5);
      return Math.abs(x) > 14 + (y + 41) * 0.45 || y > -31 + Math.abs(Math.sin((x + 40) * 0.63)) * 2
        ? null
        : k % 2
          ? pick(SNOWR, 0.85 - (y + 41) / 30)
          : pick(SILK, 0.85 - (y + 41) / 22);
    });
    capped(l, -14, 14, -40, 3);
  });
};
/** Candy floss `r` px round on its stick, its foot in the hand that holds it. */
const floss =
  (r: number): Paint =>
  (b) => {
    part(b, (l) => l.line([0, 0], [0, -7], 1.4, SNOWR[3]));
    part(b, (l) => {
      const y = -6 - r;
      l.ball([0, y], [r, r], SILK, FROM);
      for (let k = 0; k < 7; k++) {
        const a = (k / 7) * Math.PI * 2;
        l.ball([Math.cos(a) * r * 0.75, y + Math.sin(a) * r * 0.75], [r * 0.45, r * 0.42], SILK, FROM);
      }
      l.ball([-r * 0.1, y - r * 0.1], [r * 0.6, r * 0.55], SILK, FROM);
    });
  };
/** The child who gets it, waiting with an arm up, or its legs alone under the floss that hides it. */
const eater =
  (step: number, up: boolean): Paint =>
  (b) => {
    part(b, (l) => {
      l.line([-2, -4], [step ? -4 : -2, 0], 2.8, hex("2c3650"));
      l.line([2, -4], [step ? 4 : 2, 0], 2.8, hex("3a4a6a"));
    });
    part(b, (l) => {
      l.line([4, -9], [8, up ? -16 : -10], 2.4, COATS[1][1]);
      l.ball([8.4, up ? -16.6 : -10], [1.6, 1.6], SKIN);
    });
    part(b, (l) => l.fill(-5, -11, 5, -3, (x) => pick(COATS[1], 0.75 - (x + 5) / 15)));
    head(b, 1, [0, -15], 1, up);
  };

export const FOLK: Picture[] = [
  ...[0, 1].flatMap((k): Picture[] => [
    [`puller-${k}-0`, puller(k, 0)],
    [`puller-${k}-1`, puller(k, 1)],
    [`rider-${k}-0`, rider(k, false)],
    [`rider-${k}-1`, rider(k, true)],
    [`eater-${k}`, eater(k, false)],
  ]),
  ["kidsled", kidsled],
  ["rope", (l) => l.line([-10, -6], [10, -7], 1, PLANKS[3])],
  ["eater-up", eater(0, true)],
  ["cathouse-0", catHouse(-1.4), 1.5],
  ["cathouse-1", catHouse(1.4), 1.5],
  ["cathouse-2", catHouse(0, true), 1.5],
  ["flossstall", flossStall, 1.4],
  ...[5, 9, 14].map((r, k): Picture => [`floss-${k}`, floss(r)]),
];
