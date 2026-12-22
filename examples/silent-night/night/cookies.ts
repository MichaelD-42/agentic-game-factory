import {
  BISCUIT,
  ALMOND,
  SPRIG,
  DRUMMER,
  ENGINE,
  GENERAL,
  GOOSE,
  JACK,
  MAX,
  SMOKER,
  SLEEPYHEAD,
  TIDDLER,
  WAGON,
  type Horde,
} from "./horde";
import type { Wichtel } from "./walk";
import type { Tiers } from "./gifts";
import type { Random } from "./random";

export const EVERY = 0.7; // s between throws
const QUICK = 0.85; // share of the wait left per quick-hands tier
const POINTS = 2; // grump points a plain cookie takes; each bigger-cookies tier adds one
export const RANGE = 175; // px: the nearest grump within it is the target, over a third of the screen's width
const FLY = 200; // px/s, twice the Wichtel's walk
const LIFE = RANGE / FLY; // s a cookie flies: as far as the range
const SIZE = 4; // px: a cookie's body for hits, a little under its 12 px look
export const FLYING = 32; // cookies in the air at once: 6 a throw every 0.31 s at the top tiers keeps about 18 aloft
export const PULL = 56; // px around the Wichtel a crumb flies to him from, before the hut's magnet mittens
const ZIP = 200; // px/s a pulled crumb flies, faster than he walks
const SWEEP = 0.92; // share of its way to him each crumb has left after a step of a won night's sweep: any distance takes under 1.5 s
const CAUGHT = 4; // px from him a crumb counts
export const CRUMBS = 200; // crumbs lying in the snow at once
const LUCKY = 4; // px beside the first a lucky second crumb lies, so both show
const SHARED: Record<number, number> = { [TIDDLER]: 2, [BISCUIT]: 3, [SPRIG]: 3, [ALMOND]: 3 }; // how many of a kind leave one crumb between them
const MORE: Record<number, number> = {
  [SLEEPYHEAD]: 3,
  [DRUMMER]: 2,
  [SMOKER]: 1,
  [JACK]: 2,
  [GOOSE]: 3,
  [ENGINE]: 5,
}; // crumbs beyond the one, by kind
export const ARC = 0.5; // s a delivery's crumb flies out of the chimney before it can be caught

/** Cookies in flight: a fixed pool in typed arrays, so a step allocates nothing. */
export class Cookies {
  readonly x = new Float32Array(FLYING);
  readonly y = new Float32Array(FLYING);
  readonly vx = new Float32Array(FLYING);
  readonly vy = new Float32Array(FLYING);
  readonly life = new Float32Array(FLYING); // s left in the air; 0 is a free slot
  wait = EVERY; // s to the next throw
  hot = 0; // s left his cookies come fresh from Pipari's tray, twice as fast
  thrown = 0; // throws this night, read by the scene's sound
  private readonly targets = new Int16Array(MAX); // the grumps one throw aims at, nearest first

  /** Throws at the nearest grump when due, flies every cookie, and lets a hit calm; returns how many Humbugs it calmed. */
  step(w: Wichtel, horde: Horde, crumbs: Crumbs, tiers: Tiers, dt: number) {
    this.wait = Math.max(0, this.wait - (this.hot > 0 ? 2 * dt : dt));
    this.hot = Math.max(0, this.hot - dt);
    if (this.wait === 0 && this.throwAt(w, horde, 1 + tiers.count)) {
      this.wait = EVERY * QUICK ** tiers.quick;
      this.thrown++;
    }
    let calmed = 0;
    for (let c = 0; c < FLYING; c++) {
      if (this.life[c] <= 0) continue;
      this.life[c] = Math.max(0, this.life[c] - dt); // exactly 0 frees the slot for indexOf
      this.x[c] += this.vx[c] * dt;
      this.y[c] += this.vy[c] * dt;
      const i = this.touching(c, horde);
      if (i < 0) continue;
      this.life[c] = 0;
      calmed += calmBy(horde, crumbs, i, POINTS + tiers.power);
    }
    return calmed;
  }

  /** Throws `count` cookies, each at the next-nearest grump, spares at those again but never twice at the General; false when none flew. */
  private throwAt(w: Wichtel, horde: Horde, count: number) {
    let found = 0;
    while (found < count) {
      const i = nearest(w, horde, this.targets, found);
      if (i < 0) break;
      this.targets[found++] = i;
    }
    for (let k = 0; k < count && found > 0; k++) {
      const c = this.life.indexOf(0);
      if (c < 0) return k > 0; // a full pool: try again next step unless one flew
      const i = this.targets[k % found];
      if (k >= found && horde.kind[i] === GENERAL) continue; // all at him, cookies first calmed him in a median 14 s
      const d = Math.hypot(horde.x[i] - w.x, horde.y[i] - w.y) || 1;
      this.x[c] = w.x;
      this.y[c] = w.y;
      this.vx[c] = ((horde.x[i] - w.x) / d) * FLY;
      this.vy[c] = ((horde.y[i] - w.y) / d) * FLY;
      this.life[c] = LIFE;
    }
    return found > 0;
  }

  private touching(c: number, horde: Horde) {
    for (let i = 0; i < MAX; i++) {
      if (
        horde.grumpy(i) &&
        Math.hypot(horde.x[i] - this.x[c], horde.y[i] - this.y[c]) < SIZE + horde.radius(i)
      )
        return i;
    }
    return -1;
  }
}

/** Takes `points` off grumpy Humbug i; a calmed one drops a crumb, of the smallest only some, a big one more, and with the lucky sock's luck a second. Returns 1 when it calmed, else 0. */
export function calmBy(horde: Horde, crumbs: Crumbs, i: number, points: number) {
  if (!horde.hit(i, points)) return 0;
  const share = SHARED[horde.kind[i]] ?? 1;
  if (share > 1 && crumbs.shared++ % share > 0) return 1;
  crumbs.drop(horde.x[i], horde.y[i]);
  const led = horde.kind[i] === WAGON ? ENGINE : horde.kind[i]; // the engine's crumbs lie at the wagon he hit
  const more = MORE[led] ?? 0;
  for (let k = 0; k < more; k++)
    crumbs.drop(horde.x[i] + (k % 2 ? 7 : -7), horde.y[i] + 3 - 8 * Math.floor(k / 2));
  if (crumbs.luck > 0 && crumbs.rand() < crumbs.luck) crumbs.drop(horde.x[i] + LUCKY, horde.y[i]);
  return 1;
}

/** As `calmBy`, without the white hit flash on any but a boss: for what hits a whole crowd at once and would hide it. */
export function calmQuietly(horde: Horde, crumbs: Crumbs, i: number, points: number) {
  const flash = horde.flash[i];
  const calmed = calmBy(horde, crumbs, i, points);
  if (horde.kind[i] !== GENERAL) horde.flash[i] = flash;
  return calmed;
}

/** Takes `points` off every grumpy Humbug within `reach` of `at`, edge to edge; returns how many it calmed. */
export function calmWithin(
  horde: Horde,
  crumbs: Crumbs,
  at: { x: number; y: number },
  reach: number,
  points: number,
) {
  let calmed = 0;
  for (let i = 0; i < MAX; i++) {
    if (horde.grumpy(i) && Math.hypot(horde.x[i] - at.x, horde.y[i] - at.y) < reach + horde.radius(i))
      calmed += calmBy(horde, crumbs, i, points);
  }
  return calmed;
}

const NONE = new Int16Array(0);

/** Whether i is among the first `taken` of `list`: a loop, so the step allocates nothing. */
function listed(list: Int16Array, taken: number, i: number) {
  for (let k = 0; k < taken; k++) if (list[k] === i) return true;
  return false;
}

/** The grump to aim at within RANGE: the dizzy General, else the nearest one, leaving out the first `taken` of `skip`; or -1. */
export function nearest(w: Pick<Wichtel, "x" | "y">, horde: Horde, skip = NONE, taken = 0) {
  const g = horde.dizzy;
  if (g >= 0 && taken === 0 && horde.grumpy(g) && Math.hypot(horde.x[g] - w.x, horde.y[g] - w.y) < RANGE)
    return g;
  let best = -1;
  let bestD = RANGE;
  for (let i = 0; i < MAX; i++) {
    if (!horde.grumpy(i) || (taken > 0 && listed(skip, taken, i))) continue;
    const d = Math.hypot(horde.x[i] - w.x, horde.y[i] - w.y);
    if (d >= bestD) continue;
    best = i;
    bestD = d;
  }
  return best;
}

/** Gingerbread crumbs in the snow; a full pool drops over the oldest. */
export class Crumbs {
  readonly x = new Float32Array(CRUMBS);
  readonly y = new Float32Array(CRUMBS);
  readonly alive = new Uint8Array(CRUMBS);
  readonly air = new Float32Array(CRUMBS); // s left of its arc out of the chimney
  fromX = 0; // the hut the arcing crumbs fly from
  fromY = 0;
  luck = 0; // chance a calmed grump drops a second crumb: the lucky sock's
  rand: Random = () => 1; // the night's, so a lucky crumb replays with its seed
  shared = 0; // the smallest ones calmed so far
  private next = 0;

  /** `air`: s it first flies from (fromX, fromY), out of reach. */
  drop(x: number, y: number, air = 0) {
    this.air[this.next] = air;
    this.x[this.next] = x;
    this.y[this.next] = y;
    this.alive[this.next] = 1;
    this.next = (this.next + 1) % CRUMBS;
  }

  get lying() {
    let lying = 0;
    for (let i = 0; i < CRUMBS; i++) lying += this.alive[i];
    return lying;
  }

  /** A won night's crumbs all fly to the Wichtel, however far; returns how many reached him. */
  sweep(w: Wichtel) {
    let caught = 0;
    for (let i = 0; i < CRUMBS; i++) {
      if (!this.alive[i]) continue;
      this.air[i] = 0;
      this.x[i] = w.x + (this.x[i] - w.x) * SWEEP;
      this.y[i] = w.y + (this.y[i] - w.y) * SWEEP;
      if (Math.hypot(this.x[i] - w.x, this.y[i] - w.y) >= CAUGHT) continue;
      this.alive[i] = 0;
      caught++;
    }
    return caught;
  }

  /** Crumbs within `pull` px fly to the Wichtel; returns how many reached him. */
  step(w: Wichtel, dt: number, pull: number) {
    let caught = 0;
    for (let i = 0; i < CRUMBS; i++) {
      if (!this.alive[i]) continue;
      if (this.air[i] > 0) {
        this.air[i] = Math.max(0, this.air[i] - dt);
        continue;
      }
      const dx = w.x - this.x[i];
      const dy = w.y - this.y[i];
      const d = Math.hypot(dx, dy);
      if (d >= pull) continue;
      if (d < CAUGHT + ZIP * dt) {
        this.alive[i] = 0;
        caught++;
        continue;
      }
      this.x[i] += (dx / d) * ZIP * dt;
      this.y[i] += (dy / d) * ZIP * dt;
    }
    return caught;
  }
}
