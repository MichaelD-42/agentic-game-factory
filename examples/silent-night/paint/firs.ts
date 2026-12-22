import { type C, SNOWR, hex, part, pick, ramp, shade } from "./brush";
import { FROM, GREENS, PLANKS, type Paint, TIN, capped } from "./tones";

// The enchanted forest's tall props, their feet at (0, 0), and the colours all of its props share.

export const BARK = ramp("2c2030 46323c 644a48 86685a a98a72");
export const GLIMMER = ramp("2a7f94 48b8c4 8ce8e0 e0fff8");
export const VIOLET = ramp("5a3f94 8a64c8 bd9af0 f0e4ff");
export const ROSE = ramp("943f7c c8649c f09ac4 ffe4f2");
export const EMBER = ramp("d9501c f58a2a fdc35a fff3b0");

/** Bark from x0 to x1, widening to its roots, with grooves down it. */
export const trunk =
  (half: number, tall: number, flare: number): Paint =>
  (b) =>
    part(b, (l) => {
      l.fill(-half - flare - 2, -tall, half + flare + 2, 0, (x, y) => {
        const low = Math.max(0, 1 + y / (tall * 0.42)); // 0 at the waist to 1 at the ground
        const wide = half + flare * low ** 2.2 + Math.sin(y * 0.7) * 0.5;
        const toes = low > 0.75 ? Math.abs(Math.sin(x * 0.55)) * 2.4 * (low - 0.75) * 4 : 0;
        if (Math.abs(x) > wide || y > -toes + 0.6) return null;
        const groove = Math.sin(x * 1.5 + Math.sin(y * 0.22) * 1.6);
        return groove > 0.86 ? BARK[0] : pick(BARK, 0.62 + (x / wide) * 0.3 + groove * 0.08);
      });
    });

/** An old fir's trunk with a small round door, a lit window and a lantern beside it. */
export const treehouse =
  (door: C[], glass: C[]): Paint =>
  (b) => {
    trunk(10, 50, 9)(b);
    part(b, (l) => {
      for (const [x, y, r] of [
        [-13, -49, 9],
        [12, -51, 10],
        [0, -58, 12],
      ])
        l.ball([x, y], [r * 1.25, r * 0.8], GREENS, FROM, { fuzz: 0.2 });
      for (const [x, y, r] of [
        [-13, -53, 9],
        [12, -55, 9],
        [0, -64, 11],
      ])
        l.ball([x, y], [r, r * 0.45], SNOWR, FROM, { fuzz: 0.14 });
    });
    part(b, (l) =>
      l.fill(-6, -17, 6, -1, (x, y) => {
        const round = Math.hypot(x / 6, (y + 11) / 6);
        if (y < -11 && round > 1) return null;
        if ((y < -11 && round > 0.8) || Math.abs(x) > 4.8) return PLANKS[3];
        return Math.round(x + 9) % 3 === 0 ? door[0] : pick(door, 0.7 + x / 16);
      }),
    );
    b.dot(2.6, -8, hex("dfe6f0"), 1.4);
    part(b, (l) => {
      l.ball([-1, -30], [4.4, 4.6], glass, [0, 0]);
      l.box(-1.4, -34, -0.6, -26, PLANKS[1]);
      l.box(-5, -30.4, 3, -29.6, PLANKS[1]);
    });
    part(b, (l) => {
      l.line([8, -25], [13, -26], 1.4, PLANKS[1]);
      l.box(11, -24, 14, -19, TIN[1]);
      l.box(12, -23, 13, -20, EMBER[2]);
    });
    capped(b, -5, 5, 0, 1.6);
    shade(b, 0, 0, 21);
  };

/** A wishing well: mossy stones, a crooked roof and water that glimmers. */
export const wishwell: Paint = (b) => {
  const stone = ramp("3a4258 5c6884 8494b0 b4c2d8");
  part(b, (l) => {
    for (const x of [-10, 10]) l.line([x, -8], [x * 0.94, -30], 2.6, PLANKS[2]);
    l.line([-10, -25], [10, -25], 1.8, PLANKS[3]);
    l.line([0, -25], [0, -14], 0.8, hex("d9c4a8"));
  });
  part(b, (l) =>
    l.fill(-13, -13, 13, 0, (x, y) => {
      const row = Math.floor((y + 13) / 4.4);
      if (Math.abs(x) > 12.6 - Math.max(0, y + 2)) return null;
      return (y + 13) % 4.4 < 0.8 || (x + 20 + row * 3.4) % 7 < 0.8
        ? stone[0]
        : pick(row === 2 ? GREENS : stone, 0.6 + x / 34);
    }),
  );
  part(b, (l) => {
    l.ball([0, -13], [13, 3.6], stone, FROM);
    l.ball([0, -13], [10, 2.3], GLIMMER, [0, 0.4]);
  });
  part(b, (l) => {
    l.fill(-16, -44, 16, -28, (x, y) => {
      const half = (y + 44) * 1.02;
      return Math.abs(x - 1) > half ? null : (y + 44) % 4 < 0.9 ? VIOLET[0] : pick(VIOLET, 0.45 + x / 50);
    });
    l.fill(-13, -45, 14, -33, (x, y) =>
      Math.abs(x - 1) < (y + 45) * 1.02 && y < -36 + Math.sin(x * 1.1) * 1.6
        ? pick(SNOWR, 0.95 - (y + 45) / 16)
        : null,
    );
  });
  capped(b, -11, 11, 0, 1.6);
  shade(b, 0, 0, 16);
};

/** A standing stone, moss at its foot, a snowflake cut into it that glows. */
export const runestone =
  (glow: C[]): Paint =>
  (b) => {
    part(b, (l) => {
      l.fill(-9, -29, 9, 0, (x, y) => {
        const wide = 8 - Math.max(0, -y - 19) ** 1.7 * 0.18 + Math.sin(y * 0.5) * 0.6;
        return Math.abs(x) > wide ? null : pick(ramp("363e56 56627e 7c8aa8 a8b6cc"), 0.62 + x / 22 + y / 120);
      });
      for (const x of [-6, -1, 5]) l.ball([x, -1.6], [3.6, 2.6], GREENS, FROM, { fuzz: 0.2 });
      l.ball([0, -28], [5, 2], SNOWR, FROM);
    });
    for (let k = 0; k < 3; k++) {
      const a = (k * Math.PI) / 3 + Math.PI / 2;
      const [x, y] = [Math.cos(a) * 4.6, Math.sin(a) * 4.6];
      b.line([-x, -15 - y], [x, -15 + y], 1, glow[2]);
    }
    b.dot(0, -15, glow[3], 1.6);
    shade(b, 0, 0, 12);
  };
