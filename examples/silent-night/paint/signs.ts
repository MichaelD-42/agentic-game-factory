import { GOLD, type Layer, OUT, SNOWR, hex, part, pick, ramp } from "./brush";
import type { Picture } from "./night";
import { FROM, PLANKS } from "./tones";

// What stands on the map's road, and a boot's dent in the snow.

/** A snowy board on its post, 24 px wide and 25 tall: the night's number or a padlock lies on its middle. */
const sign = (b: Layer) => {
  part(b, (l) => {
    l.box(-2, -10, 1, -2, PLANKS[1]);
    l.box(0, -10, 1, -2, PLANKS[2]);
  });
  part(b, (l) => {
    l.fill(-11, -22, 10, -12, (x, y) => {
      if ((x < -10 || x > 9) && (y < -21 || y > -13)) return null;
      const grain = (x * 3 + Math.floor(y / 4) * 7 + 90) % 11 < 1 && y % 4 !== 0;
      return Math.round(y) === -17
        ? PLANKS[1]
        : pick(PLANKS, 0.72 - (y + 22) / 40 + x / 60 - (grain ? 0.25 : 0));
    });
    for (const x of [-10, 9]) for (const y of [-19, -14]) l.dot(x, y, GOLD[2]);
  });
  b.fill(-11, -24, 10, -21, (x, y) =>
    y < -21.4 + Math.sin(x * 1.1) * 0.9 ? pick(SNOWR, 0.85 - (y + 24) / 8) : null,
  );
  b.fill(-6, -2, 5, 0, (x, y) =>
    Math.hypot((x + 0.5) / 5.6, (y + 0.2) / 1.9) < 1 ? pick(SNOWR, 0.9) : null,
  );
};

const lock = (b: Layer) =>
  part(b, (l) => {
    l.fill(-3, -11, 2, -6, (x, y) => {
      const d = Math.hypot(x + 0.5, Math.min(0, y + 8));
      return d > 1.4 && d < 3 ? pick(ramp("5f6c7e 97a5b8 e6edf4"), 0.6 + x / 8) : null;
    });
    l.fill(-4, -6, 3, -1, (x, y) => pick(GOLD, 0.62 + x / 16 - (y + 3) / 14));
    l.box(-1, -5, 0, -4, OUT);
    l.box(-1, -3, -1, -3, OUT);
  });

/** Six arms, each with two twigs, in ice when Frost is on. */
const snowflake = (tones: number[]) => (b: Layer) =>
  part(b, (l) => {
    for (let k = 0; k < 6; k++) {
      const a = (k * Math.PI) / 3 + Math.PI / 2;
      const at = (r: number, turn = 0) =>
        [Math.cos(a + turn) * r - 0.5, -7.5 + Math.sin(a + turn) * r] as const;
      l.line(at(0), at(6), 1, tones[2]);
      for (const s of [-1, 1]) l.line(at(3), at(5, s * 0.42), 1, tones[1]);
    }
    l.ball([-0.5, -7.5], [1.6, 1.6], tones, FROM);
  });

export const SIGNS: Picture[] = [
  ["sign", sign],
  ["lock", lock],
  ["snowflake", snowflake(ramp("5f9ad8 bfe4ff ffffff"))],
  ["snowflake-off", snowflake(ramp("33415c 5a6c8c 7f92b2"))],
  [
    "print", // a boot's dent: its floor in shade, its far rim lit
    (l) => {
      l.fill(-4, -3, 3, 0, (x, y) =>
        Math.hypot((x + 0.5) / 3.3, (y + 1.5) / 1.9) < 1 ? hex("6d84b0") : null,
      );
      l.box(-2, 0, 1, 0, SNOWR[3]);
    },
  ],
];
