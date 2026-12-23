import { type At, GOLD, Layer, OUT, SNOWR, hex, part, pick, ramp } from "./brush";

// The five freed elves at the night's size, a foot's middle at (0, 0): each her own build, hair, hat and what she carries.
import {
  type Pose,
  type Kin,
  SKIN,
  GREEN,
  BLUE,
  BLOND,
  BROWN,
  WHITE,
  COPPER,
  cone,
  band,
  ball,
  glasses,
} from "./kinwear";

export const KIN: Record<string, Kin> = {
  // Aino, the quick one: two blond plaits that stick out, a red coat, a bag for the crumbs she fetches
  aino: {
    wide: 6.5,
    tall: 14,
    coat: ramp("6a1f20 a8302c d9524a f59a7a"),
    trim: hex("eef4f8"),
    boot: BROWN,
    hair: BLOND,
    hat: GREEN,
    brim: SNOWR,
    extra: (l, _, y) => {
      l.line([-4, y + 7], [4, y + 11], 1, hex("6b3e26"));
      l.box(3, y + 10, 6, y + 13, hex("a87850"));
      l.box(3, y + 10, 6, y + 10, hex("6b3e26"));
      l.dot(4, y + 11, hex("fde68a"));
    },
    locks: (l, y, fly) => {
      for (const s of [-1, 1]) {
        ball(l, [s * 8, y + 1 - fly * 0.4], 2.2, BLOND);
        ball(l, [s * (9.5 + fly * 0.2), y + 4 - fly], 1.8, BLOND);
        l.dot(s * (10 + fly * 0.4), y + 6 - fly * 1.6, hex("c8423b"), 2);
        l.dot(s * (10.5 + fly * 0.5), y + 8 - fly * 2, BLOND[2], 1);
      }
    },
    crown: (l, y, lean) => {
      cone(l, y, { high: 10, half: 7, lean: -5 + lean }, GREEN);
      ball(l, [-6 + lean, y - 9], 2, SNOWR);
    },
  },
  // Eetu, the tall one: a striped hat with a bell, freckles, and a bell in each hand
  eetu: {
    wide: 5.5,
    tall: 17,
    coat: ramp("1a3d2a 2a5f3a 4a8f4e 7ab86a"),
    trim: hex("fde68a"),
    boot: ramp("5a1f20 8f2a25 c8423b"),
    hair: BROWN,
    hat: GREEN,
    brim: GOLD,
    extra: (l, { up, hands }, y) => {
      for (const x of [-3, 0, 3]) l.dot(x, y + 8, hex("fde68a"), 1);
      for (const s of [-1, 1]) {
        const [x, v] = hands?.[s < 0 ? 0 : 1] ?? [s * 9, up ? 0 : 11];
        const high = up || v < 3;
        ball(l, [x, y + v + (high ? -3 : 2)], 2, GOLD);
        l.dot(x, y + v + (high ? -1 : 4), OUT);
      }
    },
    locks: (l, y) => {
      for (const s of [-1, 1]) ball(l, [s * 6, y - 1], 2.4, BROWN);
    },
    crown: (l, y, lean) => {
      cone(l, y, { high: 12, half: 6.5, lean: 5 + lean, stripe: ramp("6a1f20 a8302c d9524a") }, GREEN);
      ball(l, [6 + lean, y - 10], 2, GOLD);
    },
  },
  // Lumi, the smallest: long white hair, a pale coat with a fur hem and a wide blue scarf
  lumi: {
    wide: 7,
    tall: 13,
    coat: ramp("7f9ac4 b7c9e2 dbe7f4 ffffff"),
    trim: hex("ffffff"),
    boot: WHITE,
    hair: WHITE,
    hat: BLUE,
    brim: SNOWR,
    extra: (l, _, y) => {
      l.fill(-7, y + 5, 7, y + 8, (x) => pick(BLUE, 0.5 + x / 18));
      l.box(3, y + 8, 5, y + 12, BLUE[1]);
      l.box(3, y + 12, 5, y + 12, BLUE[3]);
    },
    locks: (l, y) => {
      l.fill(-10, y - 4, 10, y + 9, (x, v) =>
        Math.abs(x) < 9 - Math.max(0, v - y - 5) * 0.5 + Math.sin(v * 1.4) * 0.5
          ? pick(WHITE, 0.62 + x / 30 + (Math.round(x) % 3 === 0 ? -0.25 : 0))
          : null,
      );
    },
    crown: (l, y, lean) => {
      cone(l, y, { high: 9, half: 7, lean: -2 + lean }, BLUE);
      const [x, v] = [-2 + lean, y - 9]; // an ice star on its tip
      for (const [a, b] of [
        [0, -2],
        [0, 2],
        [-2, 0],
        [2, 0],
      ])
        l.line([x, v], [x + a, v + b], 1, hex("cfeaff"));
      l.dot(x, v, hex("ffffff"));
    },
  },
  // Pipari, the baker: dark curls, a rose coat, an apron, a chef's hat with a green band, flour on both cheeks
  pipari: {
    wide: 7,
    tall: 14.5,
    coat: ramp("7a2450 b04478 dc78a4 f8b4cc"),
    trim: hex("fff6ec"),
    boot: BROWN,
    hair: ramp("1c1410 33241c 53392a"),
    hat: WHITE,
    brim: GREEN,
    skin: ramp("5a3220 8a5638 b57c54 d6a078"),
    extra: (l, _, y) => {
      l.fill(-4, y + 6, 4, y + 13, (x) => pick(ramp("b9c5dc e2e9f4 ffffff"), 0.6 + x / 14));
      l.ball([0, y + 10], [2, 2], ramp("8a5530 b57a44 d9a262"), [0.4, -0.6]);
      l.dot(-1, y + 9, hex("fff8f0"));
    },
    locks: (l, y) => {
      for (const s of [-1, 1])
        for (const [a, b] of [
          [7, -1],
          [8, 2],
          [6.6, 5],
        ])
          ball(l, [s * a, y + b], 2.4, ramp("1c1410 33241c 53392a"));
    },
    crown: (l, y, lean) => {
      l.fill(-6 + lean / 2, y - 6, 6 + lean / 2, y, (x) =>
        pick(WHITE, Math.round(x + 40) % 4 === 0 ? 0.35 : 0.8),
      );
      for (const [x, v, r] of [
        [-4, -8, 4.4],
        [4, -8, 4.4],
        [0, -10, 5],
      ])
        ball(l, [x + lean, y + v], r, WHITE);
    },
  },
  // Tähti, the toymaker: round, copper curls, spectacles, a leather apron and a big gold star
  tahti: {
    wide: 8,
    tall: 13.5,
    coat: ramp("43285c 6f459a 9a6cc6 c9a0e8"),
    trim: hex("fde68a"),
    boot: BROWN,
    hair: COPPER,
    hat: GREEN,
    brim: SNOWR,
    extra: (l, _, y) => {
      l.fill(-4, y + 7, 4, y + 13, (x) => pick(ramp("6b4a2c a87850 d9a066"), 0.5 + x / 12));
      l.box(-2, y + 10, 1, y + 11, hex("6b4a2c"));
      l.dot(-1, y + 9, hex("eef4f8"));
    },
    locks: (l, y) => {
      for (const s of [-1, 1])
        for (const [a, b] of [
          [7, -2],
          [8.4, 1],
          [7, 4],
        ])
          ball(l, [s * a, y + b], 2.2, COPPER);
    },
    crown: (l, y, lean) => {
      cone(l, y, { high: 9, half: 7.5, lean }, GREEN);
      const [x, v] = [lean, y - 10];
      l.fill(x - 4, v - 4, x + 4, v + 4, (p, q) => {
        const a = Math.atan2(p - x, v - q),
          r = Math.hypot(p - x, q - v);
        const reach = 1.7 + 2.6 * Math.abs((((((a * 5) / (2 * Math.PI)) % 1) + 1) % 1) - 0.5) * 2 - 0.4;
        return r < reach ? pick(GOLD, 0.75 + (p - q - x + v) / 16) : null;
      });
    },
  },
};

function face(l: Layer, y: number, who: string, { blink, up }: Pose) {
  for (const s of [-1, 1]) {
    const x = s < 0 ? -4 : 3;
    if (blink) l.box(x, y + 1, x + 1, y + 1, OUT);
    else {
      l.box(x, y - 1, x + 1, y + 1, OUT);
      l.dot(x + 1, y - 1, hex("ffffff"));
    }
    l.box(s < 0 ? -6 : 5, y + 2, s < 0 ? -5 : 6, y + 2, hex("f08a7a"));
    if (who === "eetu") l.dot(s < 0 ? -2 : 1, y + 2, hex("c27650"));
    if (who === "tahti") glasses(l, x, y);
  }
  if (up) {
    l.box(-1, y + 3, 1, y + 4, hex("8f2a25"));
    l.box(-1, y + 3, 1, y + 3, OUT);
  } else {
    l.box(-1, y + 4, 0, y + 4, hex("8f2a25"));
    l.dot(-2, y + 3, hex("8f2a25"));
    l.dot(1, y + 3, hex("8f2a25"));
  }
}

function arms(l: Layer, { coat, wide, skin = SKIN }: Kin, { up, step, hands }: Pose, y: number) {
  for (const s of [-1, 1] as const) {
    const swing = step === undefined ? 0 : (step ? s : -s) * 1.5;
    const own = hands?.[s < 0 ? 0 : 1];
    const hand: At = own
      ? [own[0], y + own[1]]
      : up
        ? [s * 9, y]
        : [s * (wide + 1.5), Math.min(-4, y + 11 + swing)];
    l.line([s * (wide - 3), y + 7], hand, 3, coat[s > 0 ? 2 : 1]);
    ball(l, hand, 1.6, skin);
  }
}

/** Elf `who` in `pose`, her boots on y 0. */
export function kin(b: Layer, who: string, pose: Pose = {}) {
  const e = KIN[who],
    { skin = SKIN } = e,
    y = -e.tall,
    lean = pose.step === undefined ? 0 : pose.step ? 1 : -1;
  part(b, (l) => {
    e.locks(l, y, pose.fly ?? 0);
    for (const s of [-1, 1]) {
      const lift = pose.step !== undefined && (pose.step === 1) === s > 0 ? 2 : 0;
      l.ball([s * 3 + 0.5, -1 - lift], [2.8, 2], e.boot, [0.4, -0.6]);
    }
    l.fill(-e.wide - 1, y + 5, e.wide + 1, -2, (x, v) => {
      const t = (v - y - 5) / (e.tall - 7),
        half = e.wide * (0.6 + 0.4 * t);
      if (Math.abs(x) > half) return null;
      return v > -3.4 ? e.trim : pick(e.coat, 0.5 + x / half / 2.6 - t * 0.12);
    });
    arms(l, e, pose, y);
    e.extra(l, pose, y);
    l.ball([0, y], [7.6, 6.4], [skin[1], skin[1]]);
    l.ball([0.7, y - 0.4], [6.9, 6], [skin[2], skin[2]]);
    l.fill(-7, y - 6, 7, y - 2, (x, v) =>
      // a fringe under the brim
      Math.hypot(x / 7.8, (v - y) / 6.6) < 1 && v < y - 2.6 + Math.sin(x * 1.3)
        ? pick(e.hair, 0.6 + x / 18)
        : null,
    );
    if (pose.bare) l.ball([0, y - 4.4], [7.4, 3.6], e.hair, [0.4, -0.6]);
    face(l, y + 1, who, pose);
  });
  if (!pose.bare) hat(b, who, y - 4, lean);
}

/** Her hat, its brim at `y`. */
export const hat = (b: Layer, who: string, y = -1, lean = 0) =>
  part(b, (l) => {
    KIN[who].crown(l, y, lean);
    band(l, y, 7.5, KIN[who].brim);
  });
