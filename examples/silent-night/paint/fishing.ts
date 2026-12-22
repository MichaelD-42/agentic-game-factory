import { WATER, penguin } from "./animals";
import { type At, type C, GOLD, type Layer, OUT, SNOWR, hex, part, pick, ramp, view } from "./brush";
import { BLUES, GREENS, PLANKS, type Paint, REDS, TIN, boards, capped, looks, moved } from "./tones";

// Ice fishing on the lake, its foot at (0, 0): a penguin with a rod, a tent, a rack of drying fish, and the day's catch.

const FISH = [ramp("3a5f8e 6f9cc8 b8d8ee f2f8fd"), ramp("a8482c e07a4a f8b888 fff0dc")];

/** A fish `long` px long, its nose at (x, y), pointing up or, `lies`, to the right. */
function fish(l: Layer, [x, y]: At, long: number, tone: C[], lies = false) {
  const put = (along: number, side: number): [number, number] =>
    lies ? [x - along, y + side] : [x + side, y + along];
  for (let k = 0; k <= long; k += 0.5) {
    const t = k / long;
    const half = t < 0.75 ? Math.sin((t / 0.75) * Math.PI) * long * 0.17 + 0.6 : (t - 0.72) * long * 0.7;
    for (let s = -half; s <= half; s += 0.5) l.dot(...put(k, s), pick(tone, 0.55 - s / half / 3));
  }
  l.dot(...put(long * 0.16, -0.5), OUT);
}

const HOLE = 22; // px beside the penguin it fishes in

/** A penguin on a crate, its rod over a hole: 0 it waits, 1 the float dips, 2 a fish leaps on the line, 3 it holds the fish up. */
const angler =
  (scarf: C, at: number): Paint =>
  (b) => {
    part(b, (l) => {
      l.ball([HOLE, -4], [11, 5], [SNOWR[3], SNOWR[4]]);
      l.ball([HOLE, -4], [9, 3.6], WATER, [0, 0.6]);
    });
    part(b, (l) => boards(l, [-13, -9, 3, 0], PLANKS, 4));
    b.box(-13, -10, 3, -9, PLANKS[4]);
    raised(b, 9, penguin(scarf, 0));
    const tip = at === 1 ? -26 : -32;
    part(b, (l) => l.line([0, -17], [HOLE - 1, tip], 1.6, PLANKS[3]));
    const end = at === 2 ? -17 : at === 3 ? -22 : -6 + at;
    b.line([HOLE, tip], [HOLE, end], 1, SNOWR[2]);
    if (at < 2)
      part(b, (l) => {
        l.box(HOLE - 1, end - 2 + at, HOLE + 1, end - 1 + at, hex("e8584e"));
        if (at === 0) l.box(HOLE - 1, end, HOLE + 1, end, SNOWR[4]);
      });
    else part(b, (l) => fish(l, [HOLE, end], 13, FISH[1]));
    if (at === 2 || at === 1)
      for (const [x, y] of [
        [-6, -9],
        [6, -10],
        [-3, -12],
        [4, -13],
      ])
        b.dot(HOLE + x, y, hex("ffffff"), 1.5);
  };

/** Paints `paint` standing `up` px over the ground. */
function raised(b: Layer, up: number, paint: Paint) {
  view.oy -= up;
  paint(b);
  view.oy += up;
}

/** A tent over a fishing hole, its flap open on a lantern's light. */
const tent =
  (cloth: C[]): Paint =>
  (b) => {
    part(b, (l) => {
      l.fill(-24, -38, 24, 0, (x, y) => {
        const half = 5 + (y + 38) * 0.48;
        if (Math.abs(x) > half) return null;
        const seam = Math.abs(Math.abs(x) - half * 0.55) < 0.6;
        return seam ? cloth[0] : pick(cloth, 0.75 - x / 60 - (y + 38) / 90);
      });
    });
    part(b, (l) =>
      l.fill(-9, -26, 9, 0, (x, y) =>
        Math.abs(x) < 2 + (y + 26) * 0.27
          ? pick(ramp("3a2418 8a4a1c f59e42 fdc35a"), 0.95 - Math.hypot(x, y + 13) / 18)
          : null,
      ),
    );
    part(b, (l) => {
      l.box(-1, -16, 1, -12, GOLD[4]);
      l.box(-1, -18, 1, -17, TIN[1]);
    });
    capped(b, -5, 5, -37, 3);
    capped(b, -24, 24, 0, 2);
  };

/** Fish hung to dry on a rail between two posts, swinging to `side`. */
const rack =
  (side: number): Paint =>
  (b) => {
    part(b, (l) => {
      for (const x of [-19, 19]) {
        l.line([x - 4, 0], [x, -32], 2.4, PLANKS[2]);
        l.line([x + 4, 0], [x, -32], 2.4, PLANKS[1]);
      }
      l.box(-23, -31, 23, -29, PLANKS[3]);
    });
    [-13, -4, 5, 14].forEach((x, k) => {
      b.line([x, -29], [x + side * 0.6, -25], 1, SNOWR[1]);
      part(b, (l) => fish(l, [x + side, -25], 13, FISH[k % 2]));
    });
    capped(b, -22, 22, -31, 3);
  };

/** A tub full of fish, and the drill that made the hole. */
const tub: Paint = (b) => {
  part(b, (l) => {
    for (let y = -14; y < 0; y += 0.5)
      l.dot(13 + Math.sin(y * 1.1) * 2.6, y, TIN[Math.cos(y * 1.1) > 0 ? 4 : 2], 1.6);
    l.box(12, -26, 14, -14, TIN[3]);
    l.line([13, -26], [19, -26], 2, TIN[2]);
    l.box(18, -31, 20, -26, REDS[2]);
  });
  part(b, (l) => {
    fish(l, [-8, -19], 12, FISH[1]);
    fish(l, [-2, -21], 13, FISH[0]);
    fish(l, [3, -18], 12, FISH[1]);
  });
  part(b, (l) => {
    l.fill(-14, -10, 8, 0, (x, y) =>
      Math.abs(x + 3) < 11 + (y + 10) * 0.05 - Math.max(0, y + 3) * 0.4
        ? (Math.round(x) + 40) % 5 === 0
          ? PLANKS[1]
          : pick(PLANKS, 0.75 - (x + 14) / 45)
        : null,
    );
    l.box(-14, -8, 8, -7, TIN[3]);
  });
  part(b, (l) => fish(l, [10, -1], 11, FISH[0], true));
};

export const FISHING: [string, Paint][] = [
  ...[REDS[2], GREENS[2]].flatMap((scarf, k) =>
    [0, 1, 2, 3].map((at): [string, Paint] => [`angler-${k}${at ? `~${at}` : ""}`, angler(scarf, at)]),
  ),
  ...looks("fishtent", [tent(REDS), tent(BLUES), tent(GREENS)]),
  ...moved("fishrack", rack),
  ["catch-0", tub],
];
