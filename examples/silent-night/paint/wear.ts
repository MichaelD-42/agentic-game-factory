import { type C, GOLD, type Layer, OUT, SNOWR, hex, pick, ramp } from "./brush";

// What a grump wears, on its head and in its face.

export type Wear =
  | "bobble"
  | "toque"
  | "carol"
  | "santa"
  | "muffs"
  | "scarf"
  | "hood"
  | "goggles"
  | "crown"
  | "badge"
  | "cap"
  | "elf"
  | "redelf"
  | "greencap"
  | "antlers"
  | "pot"
  | "nightcap"
  | "bow"
  | "wreath"
  | "moustache"
  | "patch"
  | "fang"
  | "icicles";

export const ICE = ramp("4a6ca4 7fa3d6 b4d0ec dcecf8 ffffff");
const FELT = ramp("6a1f20 a8302c d9524a f59a7a"),
  FIR = ramp("1a3d2a 2a5f3a 4a8f4e 7ab86a"),
  BLUE = ramp("2f4a80 4a6fae 7ea6d8 c3dcf2");

const brim = (l: Layer, y: number, half: number, tone = SNOWR) =>
  l.fill(-half, y - 1, half, y + 1, (x) =>
    pick(tone, 0.72 + x / (half * 4) - (Math.round(x + 40) % 3 ? 0 : 0.2)),
  );
/** A round knitted cap over the head from `y` up. */
const knit = (l: Layer, y: number, half: number, tone: C[], ball = SNOWR) => {
  l.fill(-half, y - 6, half, y, (x, v) =>
    Math.hypot(x / half, (v - y) / 5.6) < 1
      ? pick(tone, 0.55 + x / half / 3 - (Math.round(x + 40) % 4 ? 0 : 0.18))
      : null,
  );
  brim(l, y, half + 0.4);
  l.ball([0, y - 7], [2.2, 2], ball, [0.4, -0.6]);
};
const point = (l: Layer, y: number, tone: C[], lean: number, high: number) =>
  l.fill(-12, y - high, 12, y, (x, v) => {
    const t = Math.max(0, (y - v) / high),
      c = lean * t ** 1.8,
      w = 7 * (1 - t) ** 0.85 + 0.9;
    return t > 1 || Math.abs(x - c) > w ? null : pick(tone, 0.55 + (x - c) / w / 2.8);
  });

/** A pointed cap, red or green, its brim white and its tip to one side. */
const pointed = (l: Layer, y: number, half: number, santa: boolean, tone: C[]) => {
  point(l, y, tone, santa ? 7 : -6, 9);
  brim(l, y, half);
  l.ball([santa ? 8 : -7, y - 7.5], [2, 2], santa ? SNOWR : GOLD, [0.4, -0.6]);
};
const stocking = (l: Layer, y: number, half: number, tone: C[]) => {
  point(l, y + 1, tone, -5, 12);
  l.fill(-half, y, half, y + 1, (x) => tone[x > 2 ? 1 : 0]);
};
const crown = (l: Layer, y: number, tone: C[], gem: string) => {
  l.fill(-6, y - 5, 6, y, (x, v) =>
    v > y - 2.4 || Math.abs(((x + 30) % 4) - 2) * 1.3 < v - y + 5 ? pick(tone, 0.6 + x / 18) : null,
  );
  l.dot(0, y - 1, hex(gem));
};

type Hat = (l: Layer, y: number, half: number, ears?: "up" | "back") => void;
/** What sits on the head, its lower edge on row `y`, `half` px to either side. */
export const HATS: Partial<Record<Wear, Hat>> = {
  bobble: (l, y, half) => knit(l, y, half, FELT),
  carol: (l, y, half) => knit(l, y, half, FIR),
  toque: (l, y, half) => knit(l, y, half, BLUE, BLUE),
  santa: (l, y, half) => pointed(l, y, half, true, FELT),
  elf: (l, y, half) => pointed(l, y, half, false, FIR),
  redelf: (l, y, half) => pointed(l, y, half, false, FELT),
  cap: (l, y, half) => stocking(l, y, half, FELT),
  greencap: (l, y, half) => stocking(l, y, half, FIR),
  crown: (l, y) => crown(l, y, GOLD, "c8423b"),
  badge: (l, y) => crown(l, y, ICE, "ffffff"),
  antlers: (l, y, half) => {
    for (const s of [-1, 1]) {
      l.line([s * 3, y - 2], [s * 6, y - 9], 1.8, hex("a87850"));
      l.line([s * 4.5, y - 5.5], [s * 9, y - 7], 1.6, hex("a87850"));
      l.line([s * 5, y - 6], [s * 3.4, y - 9], 1.4, hex("d9a066"));
    }
    l.fill(-half, y - 2, half, y, (x) => pick(FELT, 0.55 + x / 24));
  },
  pot: (l, y, half) => {
    const tin = ramp("2e343e 5f6c7e 97a5b8 d5e1ee");
    l.fill(-half + 0.6, y - 7, half - 0.6, y, (x) => pick(tin, 0.5 + x / half / 2.6));
    l.box(-half - 0.6, y - 1, half + 0.6, y, tin[2]);
    for (const s of [-1, 1]) l.box(s * (half + 1.6) - 0.6, y - 5, s * (half + 1.6) + 0.6, y - 3, tin[1]);
  },
  nightcap: (l, y, half) => {
    l.fill(-14, y - 9, half, y, (x, v) => {
      const t = Math.max(0, (y - v) / 9),
        c = -5 * t ** 1.8,
        w = half * (1 - t) ** 0.85 + 0.9;
      return v < y - 9 || Math.abs(x - c) > w
        ? null
        : pick(Math.floor((v + 60) / 2) % 2 ? SNOWR : BLUE, 0.55 + (x - c) / w / 2.8);
    });
    l.line([-6, y - 8], [-10, y - 3], 2, BLUE[1]);
    l.ball([-10.4, y - 1.6], [2, 2], SNOWR, [0.4, -0.6]);
  },
  bow: (l, y) => {
    for (const s of [-1, 1]) {
      l.ball([s * 3.6, y - 3.4], [3.4, 2.6], FELT, [0.4, -0.6]);
      l.line([s, y - 2], [s * 3, y + 1], 1.4, FELT[1]);
    }
    l.ball([0, y - 3], [1.6, 1.6], GOLD, [0.4, -0.6]);
  },
  wreath: (l, y, half) => {
    for (let k = 0; k < 14; k++) {
      const x = -half + (2 * half * k) / 13;
      l.ball([x, y - 1.4 + Math.abs(x) * 0.16], [1.7, 1.9], FIR, [k % 2 ? 0.6 : -0.4, -0.6]);
      if (k % 3 === 1) l.dot(x, y - 1.4 + Math.abs(x) * 0.16, hex(k % 2 ? "ff5a4a" : "fde68a"), 2);
    }
  },
  muffs: (l, y, half) => {
    l.fill(-half, y - 6, half, y, (x, v) =>
      Math.abs(Math.hypot(x / half, (v - y - 1) / 6) - 1) < 0.16 ? FELT[1] : null,
    );
    for (const s of [-1, 1]) l.ball([s * (half + 0.6), y + 3], [2.4, 2.8], FELT, [0.4, -0.6]);
  },
  goggles: (l, y, half) => {
    l.fill(-half, y - 5, half, y, (x, v) =>
      Math.hypot(x / half, (v - y) / 5) < 1 ? pick(FELT, 0.55 + x / half / 3) : null,
    );
    l.box(-half, y - 1, half, y + 1, hex("5a3a24"));
    for (const x of [-3, 3]) {
      l.ball([x, y - 0.5], [2.6, 2.3], GOLD);
      l.ball([x, y - 0.5], [1.5, 1.2], [hex("7fd0ff"), hex("d6f2ff")]);
    }
  },
  hood: (l, y, half, ears) => {
    for (const s of [-1, 1]) {
      if (ears === "back") l.line([s * 5, y - 3], [s * 11, y + 2], 3.6, SNOWR[s > 0 ? 3 : 2]);
      else {
        l.ball([s * 4, y - 8], [2.3, 5.4], SNOWR, [0.4, -0.6]);
        l.box(s * 4 - 0.5, y - 11, s * 4 + 0.4, y - 6, hex("f4a0c0"));
      }
    }
    l.fill(-half - 1, y - 5, half + 1, y + 2, (x, v) =>
      Math.hypot(x / (half + 1), (v - y - 1) / 5.6) < 1 && v < y + 1 + Math.abs(x) * 0.12
        ? pick(SNOWR, 0.75 + x / 40 - (v - y) / 40)
        : null,
    );
  },
};

/** What is worn in the face, over eyes and mouth. */
export function dressed(l: Layer, wear: readonly Wear[], ey: number, my: number) {
  if (wear.includes("moustache"))
    for (const s of [-1, 1]) {
      l.line([s * 0.6, my - 1.5], [s * 4, my - 0.5], 2, hex("eef4f8"));
      l.line([s * 4, my - 0.5], [s * 6, my - 2.5], 1.4, hex("c3cede"));
    }
  if (wear.includes("patch")) {
    l.line([-8, ey - 4], [8, ey + 1], 1, OUT);
    l.ball([3, ey], [2.7, 2.5], [OUT, hex("2e343e")]);
  }
  if (wear.includes("fang")) {
    l.box(-3, my - 1, -2, my, hex("fff6d6"));
    l.box(2, my - 1, 3, my, hex("fff6d6"));
  }
  if (wear.includes("icicles"))
    for (const [x, h] of [
      [-5, 2],
      [-3, 4],
      [-1, 3],
      [1, 5],
      [3, 3],
      [5, 2],
    ])
      l.fill(x - 0.5, my + 1, x + 0.5, my + 1 + h, (_, v) => pick(ICE, 0.9 - (v - my) / 12));
}
