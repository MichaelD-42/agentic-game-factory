import type { Ground } from "../home/nights";
import { game, rescue, teddy } from "./antics";
import { type Play, type Stage, type Tale, beat, beats, go, hop, part } from "./stagecraft";

// One little story a place. Each stands on its own: nobody in it gives, takes or blocks anything.

const NUT = ["squirrel-nut-0", "squirrel-nut-1"];
const RUN = ["squirrel-run-0", "squirrel-run-1"];
const SITS = "squirrel-sit";
const HOLE = 27; // px up the oak
const BOUGH = 30; // px beside it the snow falls
const squirrel = beats([
  [0.01, (s) => s.put(1, SITS, -62, 6)],
  [2.4, (s, t) => s.put(1, NUT[beat(t, 9)], go(t, 0, 2.4, -62, -12), 6, hop(t, 4.5, 4))],
  [3.1, (s, t) => s.put(1, NUT[beat(t, 9)], go(t, 2.4, 3.1, -12, -4), 6, go(t, 2.4, 3.1, 0, HOLE)).turn(-70)],
  [3.7, (s) => s.away(1)],
  [4.3, (s, t) => s.put(1, RUN[1], go(t, 3.7, 4.3, 4, BOUGH), 6, go(t, 3.7, 4.3, HOLE, 0)).turn(40)],
  [5.4, (s) => s.put(1, SITS, BOUGH, 6)],
  [7.4, (s, t) => s.put(1, "squirrel-snowed", BOUGH, 6).turn(t > 6.6 ? Math.sin(t * 40) * 9 : 0)],
  [9.4, (s, t) => s.put(1, RUN[beat(t, 9)], go(t, 7.4, 9.4, BOUGH, 74), 6, hop(t, 4.5, 4))],
  [Infinity, (s) => s.put(1, SITS, 74, 6)],
]);
const flakes = beats([
  [6.7, (s) => s.away(3).away(4)],
  [
    7.4,
    (s, t) => {
      const [out, up] = [go(t, 6.7, 7.4, 6, 20), 20 - part(t, 6.7, 7.4) ** 2 * 18];
      s.put(3, "snowball-small", BOUGH - out, 6, up).put(4, "snowball-small", BOUGH + out, 6, up);
    },
  ],
  [Infinity, (s) => s.away(3).away(4)],
]);
/** The woods: a squirrel stashes a nut in the oak, and the bough's snow comes down on its head. */
const stash: Tale = {
  cast: 5,
  wide: 70,
  long: 10,
  play(s, t) {
    s.put(0, t < 5 ? "oak-0" : "oak-1", 0, 0);
    squirrel(s, t);
    if (t >= 5 && t < 5.4) s.put(2, "snowclump", BOUGH, 6, go(t, 5, 5.4, 52, 18));
    else s.away(2);
    flakes(s, t);
  },
};

const PULLERS = [
  ["puller-0-0", "puller-0-1"],
  ["puller-1-0", "puller-1-1"],
];
const RIDERS = [
  ["rider-0-0", "rider-0-1"],
  ["rider-1-0", "rider-1-1"],
];
const ROPE = 20; // px from the sled's middle to the rope's, and as far again to who pulls
const [RED, GREEN] = [1, 3]; // the children's pictures in the cast
/** The sled at dx on its way, `who` at the rope, the other one on it. */
function pulls(s: Stage, t: number, who: number, dx: number, still: boolean) {
  const left = who === GREEN;
  const way = left ? -1 : 1;
  const k = Number(left);
  s.put(who, PULLERS[k][still ? 0 : beat(t, 6)], dx + way * 2 * ROPE, 24).flip(left);
  s.put(2, "rope", dx + way * ROPE, 24).flip(left);
  s.put(RED + GREEN - who, RIDERS[1 - k][still ? 0 : beat(t, 1.4)], dx, 24, still ? 0 : hop(t, 3, 1)).flip(
    left,
  );
}
const ride = beats([
  [0.01, (s, t) => pulls(s, t, RED, -46, true)],
  [4, (s, t) => pulls(s, t, RED, go(t, 0, 4, -46, 46), false)],
  [
    5.6, // off the sled, on the sled: green walks to the rope's other end, red to where green sat
    (s, t) => {
      s.put(2, "kidsled", 46, 24).flip(t > 4.8);
      s.put(RED, PULLERS[0][beat(t, 6)], go(t, 4, 5.6, 86, 46), 22).flip(true);
      s.put(GREEN, PULLERS[1][beat(t, 6)], go(t, 4, 5.6, 46, 6), 26).flip(true);
    },
  ],
  [9.6, (s, t) => pulls(s, t, GREEN, go(t, 5.6, 9.6, 46, -46), false)],
  [Infinity, (s, t) => pulls(s, t, GREEN, -46, true)],
]);
/** The village: two children pull each other along in turns, and the cat behind the window follows them with its eyes. */
const sledding: Tale = {
  cast: 4,
  wide: 84,
  long: 10,
  play(s, t) {
    const dx = t < 5 ? go(t, 0, 4, -46, 46) : go(t, 5.6, 9.6, 46, -46);
    s.put(0, dx < -14 ? "cathouse-0" : dx > 14 ? "cathouse-1" : "cathouse-2", 0, 0);
    ride(s, t);
  },
};

const HEDGE = ["hedgehog-0", "hedgehog-1"];
const HOGLET = ["hoglet-0", "hoglet-1"];
const mother = (t: number) => (t < 4.4 ? go(t, 0, 4.4, -20, 24) : go(t, 5.8, 9, 24, 60));
/** Where the last little one would have its mother: it stops at the middle, then catches up. */
const dawdler = (t: number) =>
  t < 4.6 ? Math.min(0, mother(t)) : t < 6 ? go(t, 4.6, 6, 0, mother(6)) : mother(t);
/** The enchanted forest: a hedgehog lights her three little ones across; the last dawdles and has to run. */
const crossing: Tale = {
  cast: 4,
  wide: 70,
  long: 10,
  play(s, t) {
    const waits = t > 4.4 && t < 5.8;
    const walks = t > 0 && t < 9 && !waits;
    s.put(0, HEDGE[walks ? beat(t, 5) : 0], mother(t), 0).flip(waits); // she looks round for it
    for (let k = 0; k < 2; k++)
      s.put(
        1 + k,
        HOGLET[walks ? beat(t, 7) : 0],
        mother(t) - 26 - k * 15,
        k,
        walks ? hop(t + k / 3, 4, 1.5) : 0,
      );
    const at = dawdler(t);
    const runs = at !== dawdler(t + 0.02);
    s.put(3, HOGLET[runs ? beat(t, 10) : 0], at - 56, 0, runs ? hop(t, 5, 2) : 0);
  },
};

const LEAD = ["penguin-1", "penguin-1~1", "penguin-1~2"];
const FOLLOW = ["penguin-0", "penguin-0~1", "penguin-0~2"];
const LAPS = 11; // radians they skate before the fall
const FELL_X = Math.cos(LAPS + Math.PI) * 30;
const FELL_Y = Math.sin(LAPS + Math.PI) * 9;
const tilt = (a: number) => (Math.sin(a) > 0.5 ? 1 : Math.sin(a) < -0.5 ? 2 : 0);
const glide = (s: Stage, k: number, keys: string[], a: number) =>
  s.put(k, keys[tilt(a)], Math.cos(a) * 30, Math.sin(a) * 9).flip(Math.sin(a) > 0);
const falls: Play = (s, t) => {
  const slid = 1 - (1 - part(t, 5.5, 6.3)) ** 2;
  if (t < 9.4) s.put(1, "skater-sat", FELL_X + slid * 8, FELL_Y).turn((1 - part(t, 5.5, 6.6)) * 360);
  else s.put(1, FOLLOW[t < 10.4 ? 1 + beat(t, 4) : 0], FELL_X + 8, FELL_Y);
  if (t > 9.4) s.put(2, "heart", FELL_X, FELL_Y + 2, go(t, 9.4, 11, 28, 40));
};
const helps: Play = (s, t) => {
  const near = part(t, 7, 8.6);
  const x = go(near, 0, 1, -FELL_X, FELL_X - 9);
  s.put(0, LEAD[near > 0 && near < 1 ? 1 + beat(t, 3) : 0], x, go(near, 0, 1, -FELL_Y, FELL_Y + 1));
};
/** The lake: two penguins skate as a pair, one lands on its bottom, and the other comes to help it up. */
const skating: Tale = {
  cast: 3,
  wide: 44,
  long: 11,
  play(s, t) {
    s.away(2);
    if (t < 5.5) {
      glide(s, 0, LEAD, t * 2);
      glide(s, 1, FOLLOW, t * 2 + Math.PI);
    } else {
      falls(s, t);
      helps(s, t);
    }
  },
};

const EATER = ["eater-0", "eater-1"];
/** The market: the floss grows and grows, until the child who carries it off is all legs. */
const candy: Tale = {
  cast: 3,
  wide: 78,
  long: 10,
  play(s, t) {
    s.put(0, "flossstall", 0, 0);
    const x = go(t, 5.2, 9.4, 34, 74);
    const walks = t > 5.2 && t < 9.4;
    if (t < 4.8) s.put(1, "eater-up", x, 8, t > 0 && t < 4.4 ? hop(t, 2, 3) : 0);
    else s.put(1, EATER[walks ? beat(t, 5) : 0], x, 8);
    if (t === 0) return s.away(2);
    const given = part(t, 4.2, 5);
    const size = t < 1.6 ? "floss-0" : t < 3 ? "floss-1" : "floss-2";
    s.put(2, size, given * (x + 6), 1 + given * 8, 30 - given * 22).turn(walks ? Math.sin(t * 7) * 8 : 0);
  },
};

const MICE = ["mouse-lift-0", "mouse-lift-1"];
/** The bakery: three mice make off with a biscuit, nearly drop it, and get it away. */
const heist: Tale = {
  cast: 4,
  wide: 66,
  long: 10,
  play(s, t) {
    const x = t < 4 ? go(t, 0, 4, -44, 0) : go(t, 6, 9.6, 0, 44);
    const tips = t > 4 && t < 6;
    const still = t === 0 || t > 9.6;
    for (let k = 0; k < 3; k++) {
      const strays = tips ? Math.sin(t * 9 + k * 2) * 5 : 0;
      s.put(k, MICE[still ? 0 : beat(t + k / 5, tips ? 11 : 6)], x + (k - 1) * 14 + strays, 0);
    }
    s.put(3, "bigbiscuit", x, 1, 16 + (still ? 0 : hop(t, 6, 1.5))).turn(
      tips ? Math.sin((t - 4) * Math.PI * 2) * 16 : 0,
    );
  },
};

export const TALES: Record<Ground, Tale> = {
  woods: stash,
  village: sledding,
  forest: crossing,
  lake: skating,
  market: candy,
  bakery: heist,
  mountain: rescue,
  factory: teddy,
  castle: game,
};
