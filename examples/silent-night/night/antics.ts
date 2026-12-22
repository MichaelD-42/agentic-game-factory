import { type Tale, beat, beats, go, hop, part } from "./stagecraft";

// The little stories of the mountain, the factory and the castle; the other places' are in tales.ts.

const DIG = ["digger-0", "digger-1"];
const LOOK = ["marmot", "marmot~2"];
const WAG = ["rescuer", "rescuer~1", "rescuer", "rescuer~2"];
const dog = beats([
  [0.01, (s) => s.put(0, DIG[0], -30, 2)],
  [4.6, (s, t) => s.put(0, DIG[beat(t, 8)], go(t, 0, 0.8, -30, -14), 2)],
  [5, (s) => s.put(0, DIG[0], -14, 2)],
  [Infinity, (s, t) => s.put(0, WAG[Math.floor(t * 8) % 4], -22, 2)],
]);
const marmot = beats([
  [3.4, (s) => s.put(1, "snowheap-0", 22, 0)],
  [4.6, (s) => s.put(1, "snowheap-1", 22, 0)],
  [5.2, (s) => s.put(1, "marmot~1", 22, 0)],
  [7, (s, t) => s.put(1, LOOK[beat(t, 1.6)], 22, 0, hop(t, 2, 4))],
  [Infinity, (s, t) => s.put(1, LOOK[beat(t, 1.6)], 22, 0)],
]);
/** The mountain: the rescue dog digs into a heap of snow, and out comes a marmot. */
export const rescue: Tale = {
  cast: 6,
  wide: 56,
  long: 10,
  play(s, t) {
    dog(s, t);
    marmot(s, t);
    for (let k = 0; k < 3; k++) {
      const u = (t * 1.8 + k / 3) % 1;
      if (t > 0.8 && t < 4.6) s.put(2 + k, "snowball-small", -14 - u * 34, 2, Math.sin(u * Math.PI) * 20 + 4);
      else s.away(2 + k);
    }
    if (t > 6.4) s.put(5, "heart", 0, 3, go(t, 6.4, 8.4, 24, 38));
    else s.away(5);
  },
};

const TREAD = ["conveyor-0", "conveyor-1"];
const BEAR = ["bear-sit", "bear-dust"];
const BED = 21; // px up its tread lies
const bear = beats([
  [2.6, (s, t) => s.put(1, BEAR[0], go(t, 0, 2.6, -24, 32), 1, BED)],
  [
    3.1,
    (s, t) =>
      s
        .put(1, "bear-flat", go(t, 2.6, 3.1, 32, 48), 6, BED * (1 - part(t, 2.6, 3.1) ** 2))
        .turn(go(t, 2.6, 3.1, -180, 0)),
  ],
  [4.2, (s) => s.put(1, "bear-flat", 48, 6)],
  [5.6, (s, t) => s.put(1, BEAR[beat(t, 6)], 48, 6)],
  [8, (s, t) => s.put(1, BEAR[beat(t, 6)], go(t, 5.6, 8, 48, -24), 9, hop(t, 3, 5)).flip(true)],
  [9, (s, t) => s.put(1, "bear-climb", -24, 1, go(t, 8, 9, 0, BED))],
  [10, (s, t) => s.put(1, BEAR[0], go(t, 9, 10, -24, 0), 1, BED)],
  [Infinity, (s, t) => s.put(1, BEAR[beat(t, 3)], 0, 1, BED)],
]);
/** The factory: a teddy rides off the end of its belt, dusts itself off, climbs back on, and waves. */
export const teddy: Tale = {
  cast: 2,
  wide: 60,
  long: 11,
  play(s, t) {
    const runs = (t > 0 && t < 2.6) || (t > 9 && t < 10);
    s.put(0, TREAD[runs ? beat(t, 8) : 0], 0, 0);
    bear(s, t);
  },
};

const BOARDS = [0, 1, 2, 3, 4, 5].map((n) => `oxo-${n}`);
const TURN = 1.3; // s a move takes
const OVER = 5 * TURN;
const CAUGHT = 9.6; // s: somebody might be coming
/** The k-th guard, 0 the one who wins. */
function guard(t: number, k: number) {
  if (t >= CAUGHT) return "offduty-stand";
  if (t >= OVER) return k === 0 ? "offduty-cheer" : "offduty-ponder";
  return Math.floor(t / TURN) % 2 === k && t % TURN > 0.6 ? "offduty-draw" : "offduty-ponder";
}
/** The castle: two ice guards play noughts and crosses in the snow; one wins, and then both have stood there all along. */
export const game: Tale = {
  cast: 3,
  wide: 46,
  long: 11,
  play(s, t) {
    s.lay(0, BOARDS[Math.min(5, Math.floor(t / TURN))], 0, 6);
    s.put(1, guard(t, 0), -29, 2, t >= OVER && t < CAUGHT ? hop(t, 2.4, 6) : 0);
    s.put(2, guard(t, 1), 29, 2).flip(true);
  },
};
