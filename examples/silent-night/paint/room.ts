import {
  BROWN,
  GOLD,
  GREEN,
  INK,
  LILA,
  Layer,
  OUT,
  RED,
  SNOWR,
  WOOD,
  heart,
  hex,
  part,
  pick,
  ramp,
} from "./brush";
import { fir, gift } from "./things";
import { outside } from "./window";

const LOG = ramp("150c0a 22140f 331f15 492d1c 644024 83582f a87842"),
  STONE = ramp("1f2028 33343f 4b4b57 686570 8a8488 b0a696"),
  PLANK = ramp("1c100b 2e1b11 462a19 613d23 80542f");
const fireAt = (x: number, y: number) => Math.max(0, 1 - Math.hypot((x + 159) / 250, (y - 70) / 210));
function logs(b: Layer) {
  const sway = (x: number) => Math.sin(x / 37) * 0.8;
  b.fill(-480, -240, 480, 98, (x, y) => {
    const r = (((y + sway(x)) % 17) + 17) % 17,
      row = Math.floor((y + sway(x)) / 17),
      grain = Math.sin(x / 23 + row * 2.1) * Math.sin(x / 7 + y * 0.9 + row) * 0.05,
      seam = (((x + row * 131) % 260) + 260) % 260 < 1;
    const high = Math.max(0, (-y - 60) / 260);
    return pick(
      LOG,
      seam || r < 1.2
        ? 0.04
        : 0.2 +
            Math.sin((r / 17) * Math.PI) * 0.17 +
            (r < 6 ? 0.04 : -0.02) +
            grain +
            fireAt(x, y) * 0.42 +
            Math.max(0, 1 - Math.hypot((x - 300) / 190, y / 120)) * 0.14 -
            high,
    );
  });
}

function boards(b: Layer) {
  b.fill(-480, 98, 480, 720, (x, y) => {
    const d = y - 98,
      far = 60 + d,
      u = (x / far) * 13,
      k = Math.floor(u / 3.2),
      e = (((u / 3.2) % 1) + 1) % 1;
    const cut = Math.abs(((d + k * 47) % 110) - 3) < 0.6 && d > 4;
    return pick(
      PLANK,
      e < 0.035 || cut || d < 2
        ? 0.02
        : 0.42 +
            Math.sin(k * 5.3) * 0.08 +
            Math.sin(y / 3 + x / 30 + k) * 0.03 +
            fireAt(x, y * 0.8) * 0.45 -
            Math.min(0.32, d / 900),
    );
  });
  b.fill(-112, 99, 112, 128, (x, y) => {
    const h = Math.hypot(x / 108, (y - 113) / 13.5);
    if (h > 1) return null;
    return h > 0.9
      ? hex("fde68a")
      : h > 0.8
        ? hex("2a5f3a")
        : pick(RED, 0.42 + (Math.floor(h * 14) % 2) * 0.12 - x / 700);
  });
}

function hearth(b: Layer) {
  // the hearth
  part(b, (l) => {
    l.fill(-204, 26, -114, 99, (x, y) => {
      const r = Math.floor((y - 26) / 9),
        u = (x + (r % 2) * 8 + 400) % 16,
        v = (y - 26) % 9;
      return u < 1 || v < 1
        ? STONE[0]
        : pick(
            STONE,
            0.5 +
              Math.sin(Math.floor((x + (r % 2) * 8 + 400) / 16) * 7 + r * 3) * 0.13 -
              v / 30 +
              (Math.abs(x + 159) < 34 ? 0.12 : 0),
          );
    });
  });
  part(b, (l) =>
    l.fill(-188, -240, -130, 26, (x, y) => {
      const r = Math.floor((y + 240) / 9),
        u = (x + (r % 2) * 8 + 400) % 16,
        v = (y + 240) % 9;
      return u < 1 || v < 1
        ? STONE[0]
        : pick(
            STONE,
            0.4 + Math.sin(Math.floor((x + (r % 2) * 8 + 400) / 16) * 5 + r * 3) * 0.12 - v / 30 + y / 900,
          );
    }),
  );
  part(b, (l) =>
    l.fill(-186, 52, -132, 98, (x, y) => {
      const u = (x + 159) / 27;
      return y < 52 + u * u * 9
        ? null
        : pick(
            ramp("0d0a0c 1f1210 4a1f14 8a3a18"),
            0.1 + Math.max(0, 1 - Math.hypot(u * 0.8, (y - 98) / 34)) * 0.8,
          );
    }),
  );
}

function mantel(b: Layer) {
  part(b, (l) => {
    l.fill(-210, 22, -108, 30, (x, y) =>
      pick(WOOD, 0.95 - (y - 22) / 9 - Math.abs(x + 159) / 260 + Math.sin(x / 5) * 0.04),
    );
  });
  for (const [x, h] of [
    [-200, 11],
    [-192, 8],
    [-120, 12],
  ] as const) {
    part(b, (l) => l.fill(x - 2, 22 - h, x + 2, 21, (p) => pick(SNOWR, 0.8 - (p - x) / 8)));
    b.ball([x, 22 - h - 3], [1.7, 3.2], ramp("f59e42 fde68a fffbe0"));
  }
  part(b, (l) => {
    l.fill(-174, 10, -162, 21, (x) => pick(RED, 0.8 - (x + 174) / 18));
    l.box(-161, 13, -159, 18, hex("a03c3e"));
  });
  gift(b, [-146, 22], [13, 9], "2f7a44", "fde68a");
}

function door(b: Layer) {
  // the door, its wreath and lintel
  part(b, (l) =>
    l.fill(-23, 45, 15, 99, (x, y) =>
      y < 45 + ((x + 4) / 19) ** 2 * 5 ? null : pick(WOOD, 0.62 - (x + 4) / 70),
    ),
  );
  part(b, (l) =>
    l.fill(-19, 49, 11, 99, (x, y) => {
      if (y < 49 + ((x + 4) / 15) ** 2 * 4) return null;
      const u = (x + 19) % 7.6;
      return u < 0.9
        ? hex("45181f")
        : pick(
            ramp("5a1f22 7f2b2c a03c3e c05a50"),
            0.75 - u / 16 - (y - 49) / 130 + Math.sin(y / 4 + x) * 0.04,
          );
    }),
  );
  for (const y of [56, 91]) b.fill(-18, y, 4, y + 1.6, (x) => pick(INK, 0.9 - (x + 18) / 40));
  b.ball([6, 78], [1.8, 1.8], GOLD);
  part(b, (l) => {
    for (let a = 0; a < 6.3; a += 0.14)
      l.ball([-4 + Math.cos(a) * 6, 68 + Math.sin(a) * 6], [2.2, 2.2], GREEN, [-0.5, -0.7], { fuzz: 0.3 });
    for (const a of [0.4, 1.9, 3.1, 4.4, 5.5])
      l.ball([-4 + Math.cos(a) * 6, 68 + Math.sin(a) * 6], [1.2, 1.2], ramp("c8423b ff8a7a"));
    for (const s of [-1, 1]) l.ball([-4 + s * 2.6, 74.5], [2.6, 1.6], ramp("a8302c e4685c"));
  });
}

function corner(b: Layer) {
  // the tree in its corner
  fir(b, -72, 104, 60, { far: false, snow: 0.12, lights: true });
  gift(b, [-92, 107], [12, 9], "a8302c", "fde68a");
  gift(b, [-56, 107], [9, 7], "4a6390", "eef4f8");
}

function furniture(b: Layer) {
  // what stands along the wall of a wide room: a clock, a dresser, and the window's dark
  part(b, (l) => {
    l.fill(-246, 12, -222, 99, (x, y) => pick(WOOD, 0.6 - (x + 234) / 40 - (y > 90 || y < 16 ? 0.2 : 0)));
    l.ball([-234, 26], [9, 9], ramp("cdbf98 f4efd8 fffbe6"));
    l.line([-234, 26], [-234, 20.5], 1, OUT);
    l.line([-234, 26], [-230, 28], 1, OUT);
    l.box(-241, 42, -227, 80, hex("1c100b"));
    l.line([-234, 43], [-231, 66], 1, hex("c98a2c"));
    l.ball([-231, 69], [4, 4], GOLD);
  });
  part(b, (l) => {
    l.fill(200, 8, 262, 99, (x, y) =>
      (y - 8) % 24 < 3 || x < 203 || x > 259 ? pick(WOOD, 0.7 - (x - 200) / 160) : hex("1c100b"),
    );
    for (let r = 0; r < 4; r++)
      for (let k = 0; k < 5; k++) {
        const x = 208 + k * 11,
          y = r === 3 ? 98 : 31 + r * 24;
        if ((r * 5 + k) % 4 === 3) continue;
        const c = [RED, GREEN, LILA, BROWN, ramp("3d5890 5f7cb0 93abd0")][(r + k * 2) % 5];
        if ((r + k) % 2) l.ball([x, y - 4.5], [4, 4.5], c);
        else l.fill(x - 3.5, y - 12, x + 3.5, y, (p) => pick(c, 0.85 - (p - x + 3.5) / 9));
      }
  });
}

function heartPicture(b: Layer) {
  const x = -92;
  part(b, (l) => l.fill(x - 11, -44, x + 11, -14, (p) => pick(GOLD, 0.6 - (p - x) / 40)));
  b.fill(x - 8, -41, x + 8, -17, (_, v) => pick(ramp("3a2230 5c3444 8a5a60"), 0.4 - v / 60));
  heart(b, x - 3, -32);
}

function lightString(b: Layer) {
  // the string of lights
  for (let x = -480; x < 480; x++) b.dot(x, sag(x), hex("1a3d2a"), 1.6);
}

export function room(b: Layer) {
  logs(b);
  boards(b);
  hearth(b);
  mantel(b);
  door(b);
  corner(b);
  furniture(b);
  heartPicture(b);
  outside(b);
  lightString(b);
}

const sag = (x: number) => -60 + Math.sin(((((x % 60) + 60) % 60) / 60) * Math.PI) * 9;
