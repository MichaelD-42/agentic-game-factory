import { type C, INK, type Layer, OUT, SNOWR, hex, part, pick, ramp } from "./brush";
import { FROM, ICY, PLANKS, type Paint, boards, capped, eye } from "./tones";

// The animals of the woods and the lake, each foot at (0, 0).

export const FOX = [ramp("8a3f18 c8642a ec9244 f8bc78"), ramp("8ea2c4 c3cede e6edf4 ffffff")];

export const HARE = [ramp("a9bcd6 cfdded eef4f8 ffffff"), ramp("4f3626 6f4d35 8f6a4a b08a66")];

export const WATER = ramp("0d1626 16243c 22365a 35507e");

/** A fox: running, its tail behind it, or `sits`. */
export const fox =
  (coat: C[], run: number, sits = false): Paint =>
  (b) => {
    const pale = coat === FOX[1] ? SNOWR : ramp("d9c4a8 f4e8d4 fffaf0");
    if (sits) {
      part(b, (l) => {
        l.line([-4, -2], [-9, -4], 5, coat[1]);
        l.ball([-9, -5], [2, 2.4], pale);
      });
      part(b, (l) => {
        l.ball([0, -5], [4.6, 5.4], coat, FROM);
        l.ball([1.6, -5], [2.4, 4], pale, FROM);
        l.box(-1, -1, 3, 0, hex("3f2a20"));
      });
      head(b, 1, -13, coat, pale);
      return;
    }
    part(b, (l) => {
      l.line([-7, -7], [-15, -9 + run], 5.4, coat[1]);
      l.ball([-16, -9.4 + run], [3, 2.6], pale, FROM);
    });
    part(b, (l) => {
      for (const x of [-5, 5]) l.line([x, -4], [x + (run ? -3 : 3), -0.5], 2, hex("3f2a20"));
      for (const x of [-4, 6]) l.line([x, -4], [x + (run ? 3 : -2), -0.5], 2, hex("4f362a"));
      l.ball([0, -6.4], [8, 3.8], coat, FROM);
      l.ball([5, -5], [3.4, 2.4], pale, FROM);
    });
    head(b, 10, -10, coat, pale);
  };

function head(b: Layer, x: number, y: number, coat: C[], pale: C[]) {
  part(b, (l) => {
    for (const s of [-1, 1]) l.line([x + s * 3, y - 2], [x + s * 3.6, y - 6], 2.2, coat[s > 0 ? 2 : 1]);
    l.ball([x, y], [5, 4], coat, FROM);
    l.ball([x + 3, y + 1.6], [3.4, 1.9], pale, FROM);
    l.dot(x + 6, y + 0.6, OUT, 2);
    eye(l, x - 1, y - 1);
    eye(l, x + 3, y - 1);
  });
}

export const hare =
  (coat: C[]): Paint =>
  (b) => {
    part(b, (l) => {
      l.ball([-6.4, -4.6], [2.2, 2.2], SNOWR, FROM);
      l.ball([-1, -5], [5.6, 4.8], coat, FROM);
      l.ball([-2, -1.4], [3.6, 1.6], coat, FROM);
      l.ball([4.4, -1.2], [2, 1.4], coat, FROM);
    });
    part(b, (l) => {
      l.line([3, -13], [1, -19], 2.6, coat[1]);
      l.line([5, -13], [5.4, -20], 2.6, coat[2]);
      l.line([5, -14], [5.4, -18], 1, hex("f0a8b4"));
      l.ball([4.6, -10], [4.2, 3.8], coat, FROM);
      eye(l, 5, -11);
      l.dot(8.4, -9.4, hex("e88a9a"), 1.4);
      l.dot(4, -8, hex("f0b0b8"), 1.4);
    });
  };

/** `turn`: 0 its face to us, 1 to its side, 2 its back; `indoors`: on a wall's perch, not a snowy stump. */
export const owl =
  (coat: C[], { turn = 0, shut = false, indoors = false } = {}): Paint =>
  (b) => {
    part(b, (l) => {
      if (indoors) {
        l.box(-9, -8, 9, -6, PLANKS[2]);
        for (const s of [-1, 1]) l.line([s * 6, -6], [s * 3, -1], 2, PLANKS[1]);
        return;
      }
      boards(l, [-7, -7, 7, 0], PLANKS, 9);
      l.ball([0, -7], [7.4, 2.4], ramp("b98a58 dcb27c f0d4a4"));
      capped(l, -7, 7, -7, 2);
    });
    part(b, (l) => {
      for (const s of [-1, 1]) l.line([s * 4, -22], [s * 6, -26], 2.4, coat[1]);
      l.ball([0, -15.5], [6.6, 8.6], coat, FROM);
      l.ball([0, -12.4], [4, 4.6], ramp("d9c4a8 f4e8d4 fffaf0"), FROM);
      for (const [x, y] of [
        [-2, -13],
        [1, -13],
        [0, -11],
        [-2, -9.6],
        [2, -10],
      ])
        l.dot(x, y, coat[1]);
      for (const s of [-1, 1]) l.line([s * 6.4, -17], [s * 6, -11], 2.4, coat[0]);
      if (turn === 2) return l.ball([0, -19], [5, 3], [coat[1], coat[2]], FROM); // the back of its head
      for (const s of turn ? [1] : [-1, 1]) {
        const x = s * 3 + turn;
        l.ball([x, -19], [3, 3], [hex("fff6d6"), hex("ffffff")]);
        if (shut) l.box(x - 2, -19, x + 1, -18, OUT);
        else {
          l.box(x - 1, -20, x, -18, OUT);
          l.dot(x, -20, hex("ffffff"));
        }
      }
      l.box(-1 + turn * 7, -17, turn * 7, -16, hex("f5a43a"));
    });
  };

/** A leveret, its ears still short. */
export const leveret: Paint = (b) =>
  part(b, (l) => {
    for (const x of [1, 3]) l.line([x, -8], [x, -11], 1.6, HARE[1][2]);
    l.ball([-1, -3], [3.6, 3], HARE[1], FROM);
    l.ball([2.4, -6], [2.8, 2.6], HARE[1], FROM);
    l.dot(-5, -4, SNOWR[3], 2);
    eye(l, 3, -7);
  });

/** An open hole in the ice, a rim of snow round it. */
const pool = (l: Layer, rx: number, ry: number, y = -5) => {
  l.ball([0, y], [rx + 2, ry + 1.6], [ICY[3], ICY[4]]);
  l.ball([0, y], [rx, ry], WATER, [0, 0.6]);
  for (const [x, v] of [
    [-0.5, 0.2],
    [0.35, -0.2],
  ])
    l.box(x * rx, y + v * ry, x * rx + 3, y + v * ry, WATER[3]);
};

export const hole: Paint = (b) => part(b, (l) => pool(l, 12, 4));

export const seal =
  (coat: C[], under: number): Paint =>
  (b) => {
    part(b, (l) => pool(l, 17, 5));
    if (under === 3) return;
    const y = [0, 5, 12][under];
    part(b, (l) => {
      if (under < 2) {
        l.ball([-6, -9 + y * 0.5], [10, 5.2 - under], coat, FROM);
        l.line([-14, -9 + y * 0.5], [-18, -13 + y * 0.6], 2.6, coat[1]);
        l.line([-14, -9 + y * 0.5], [-19, -9 + y * 0.6], 2.6, coat[0]);
        l.ball([4, -12 + y], [5, 7 - under], coat, FROM);
      }
      l.ball([7, -19 + y], [5.6, 5], coat, FROM);
      l.ball([10.4, -17 + y], [3.2, 2.3], ramp("c3cede eef4f8 ffffff"), FROM);
      l.dot(11.6, -19 + y, OUT, 2);
      eye(l, 5, -20 + y);
      eye(l, 9, -21 + y);
    });
    if (under > 0)
      b.fill(-20, -5, 20, 14, (x, v) => {
        const out = Math.hypot(x / 17, (v + 5) / 5); // the water before it, and nothing below the hole
        return v < -4 + Math.sin(x) * 0.6 ? null : out < 1 ? pick(WATER, 0.5) : out < 1.2 ? ICY[4] : -1;
      });
  };

export const penguin =
  (scarf: C, side: number): Paint =>
  (b) => {
    const lean = (y: number) => (side * -y) / 14;
    part(b, (l) => {
      for (const s of [-1, 1]) l.ball([s * 3.4, -1], [3, 1.6], ramp("d97a1c f5a43a fdc35a"));
    });
    part(b, (l) => {
      for (const s of [-1, 1]) l.line([lean(-13) + s * 6, -13], [lean(-8) + s * 8.4, -6], 2.6, INK[1]);
      l.ball([lean(-9), -9], [7, 8], INK, FROM);
      l.ball([lean(-8) + 0.6, -7.4], [4.8, 6], SNOWR, FROM);
      l.ball([lean(-19), -19], [6, 5.6], INK, FROM);
      for (const s of [-1, 1]) l.ball([lean(-18) + s * 2.4 + 0.6, -18.4], [2.7, 3], SNOWR, FROM);
      for (const s of [-1, 1]) l.box(lean(-19) + s * 2.6, -20, lean(-19) + s * 2.6 + 0.6, -18, OUT);
      l.box(lean(-17) - 0.6, -17, lean(-17) + 1.6, -16, hex("f5a43a"));
      l.box(lean(-13) - 5, -14, lean(-13) + 5, -12, scarf);
      l.box(lean(-12) + 2, -12, lean(-12) + 4, -7, scarf);
    });
  };

export const chick: Paint = (b) =>
  part(b, (l) => {
    const down = ramp("5f6f8c 8696b4 b4c2da d5e1ee");
    for (const s of [-1, 1]) l.dot(s * 2, -1, hex("f5a43a"), 2);
    l.ball([0, -4.6], [4, 4], down, FROM);
    l.ball([0, -9.6], [3.6, 3.4], INK, FROM);
    l.ball([0.4, -9], [2.6, 2], SNOWR, FROM);
    eye(l, -1, -10);
    eye(l, 2, -10);
    l.dot(0.6, -8, hex("f5a43a"));
  });
