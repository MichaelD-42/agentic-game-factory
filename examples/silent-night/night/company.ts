import { GENERAL, MAX, NUTCRACKER, rooted, type Horde } from "./horde";
import { CRUMBS, type Crumbs } from "./cookies";
import { START, type Wichtel } from "./walk";

// The freed elves, in the order won nights free them.
export const AINO = 0; // fetches crumbs
export const EETU = 1; // his bells stop the grumps near the Wichtel
export const LUMI = 2; // her ice shield takes a bump for him
export const PIPARI = 3; // hands him a tray of fresh cookies when grumps crowd him
export const TAHTI = 4; // she brings him cocoa
export const ALL = 5;

export const GAP = 21; // px each walks behind the one before
const TROT = 1.15; // times as fast as the Wichtel goes, by scarf, sled or jump too, so they catch up
const DASH = 170; // px/s Aino runs for a crumb, or as fast as the row
const FETCH = 150; // px from the Wichtel she goes for one
const HAND = 14; // px from him she hands it over
export const HUSH_REACH = 72; // px around the Wichtel Eetu's bells stop grumps
export const HUSH = 1.5; // s they stand
export const TRAY = 4; // s he throws twice as fast from Pipari's tray
export const WAITS = [10, 25, 110, 35, 160]; // s between two helps, by elf; the first comes after one wait too
export const SHIELDED = 0.8; // s no grump costs cocoa after a bump the shield took

/** The part of a night the elves read and change; `Night` fits it, without company.ts importing night.ts back. */
type Party = {
  wichtel: Wichtel;
  horde: Horde;
  dropped: Crumbs;
  cookies: { hot: number };
  speed: number;
  pull: number;
  cocoa: number;
  mugs: number;
};

/** The elves who come along: they walk in a row behind the Wichtel, and no grump heeds them. */
export class Company {
  readonly count: number;
  readonly x = new Float32Array(ALL);
  readonly y = new Float32Array(ALL);
  readonly prevX = new Float32Array(ALL);
  readonly prevY = new Float32Array(ALL);
  readonly wait = Float32Array.from(WAITS); // s until each can help again
  readonly helped = new Uint16Array(ALL); // times each has helped, for the scene's sounds and pictures
  since = Infinity; // s since Eetu last rang, for drawing it
  held = 0; // crumbs in Aino's hands
  private sought = -1; // the crumb she runs for
  private fromX: number = START[0]; // where the Wichtel was a step ago: a sled moves him after they have walked
  private fromY: number = START[1];

  constructor(count: number) {
    this.count = Math.min(count, ALL);
    for (let k = 0; k < ALL; k++) {
      this.x[k] = this.prevX[k] = START[0] - (k + 1) * GAP;
      this.y[k] = this.prevY[k] = START[1];
    }
  }

  /** Whether elf k came along and can help now. */
  ready(k: number) {
    return k < this.count && this.wait[k] <= 0;
  }

  /** Whether elf k took a step just now. */
  moves(k: number) {
    return this.prevX[k] !== this.x[k] || this.prevY[k] !== this.y[k];
  }

  private help(k: number) {
    if (!this.ready(k)) return false;
    this.wait[k] = WAITS[k];
    this.helped[k]++;
    return true;
  }

  /** One step of every elf, Tähti's mug included; returns the crumbs Aino hands over. */
  step(n: Party, dt: number) {
    const { wichtel: w, horde } = n;
    this.since += dt;
    this.prevX.set(this.x); // before anyone moves, or they are drawn a step ahead
    this.prevY.set(this.y);
    for (let k = 0; k < this.count; k++) this.wait[k] = Math.max(0, this.wait[k] - dt);
    const crowded = near(w, horde);
    if (this.ready(EETU) && crowded) this.hush(w, horde);
    else if (crowded && this.help(PIPARI)) n.cookies.hot = TRAY;
    if (n.cocoa < n.mugs && this.help(TAHTI)) n.cocoa++;
    if (this.count > 0) this.walk(n, dt);
    return this.held > 0 && this.off(w) < HAND ? this.give() : 0;
  }

  /** Aino runs for a crumb if one lies about; the others, and she with none, walk in their row. */
  private walk(n: Party, dt: number) {
    const { wichtel: w } = n;
    const pace = Math.max(n.speed * dt, Math.hypot(w.x - this.fromX, w.y - this.fromY)) * TROT; // px this step
    this.fromX = w.x;
    this.fromY = w.y;
    const out = this.fetch(w, n.dropped, n.pull, Math.max(DASH * dt, pace));
    for (let k = out ? 1 : 0; k < this.count; k++) {
      const first = k === (out ? 1 : 0);
      this.follow(k, first ? w.x : this.x[k - 1], first ? w.y : this.y[k - 1], pace);
    }
  }

  /** The crumbs Aino holds, handed over; a won night asks for them wherever she is. */
  give() {
    const { held } = this;
    this.held = 0;
    this.helped[AINO] += held;
    this.wait[AINO] = WAITS[AINO];
    return held;
  }

  /** Whether Lumi's shield takes this bump. */
  block() {
    return this.help(LUMI);
  }

  /** Aino's run, at most `most` px this step: to the nearest crumb his pull does not reach, then back to him; false while there is none. */
  private fetch(w: Wichtel, crumbs: Crumbs, pull: number, most: number) {
    if (this.held > 0) {
      this.go(AINO, w.x, w.y, most);
      return true;
    }
    if (!this.ready(AINO)) return false; // she rests between two runs
    if (!wanted(w, crumbs, pull, this.sought)) this.sought = nearest(w, crumbs, pull);
    if (this.sought < 0) return false;
    if (this.go(AINO, crumbs.x[this.sought], crumbs.y[this.sought], most)) {
      crumbs.alive[this.sought] = 0;
      this.sought = -1;
      this.held = 1;
    }
    return true;
  }

  private off(w: Wichtel) {
    return Math.hypot(this.x[AINO] - w.x, this.y[AINO] - w.y);
  }

  /** Elf k walks at most `most` px towards (x, y) and stays GAP short of it. */
  private follow(k: number, x: number, y: number, most: number) {
    const d = Math.hypot(x - this.x[k], y - this.y[k]);
    if (d > GAP) this.go(k, x, y, Math.min(most, d - GAP));
  }

  /** Elf k goes at most `most` px towards (x, y); true once there. */
  private go(k: number, x: number, y: number, most: number) {
    const dx = x - this.x[k];
    const dy = y - this.y[k];
    const d = Math.hypot(dx, dy);
    const share = d > most ? most / d : 1;
    this.x[k] += dx * share;
    this.y[k] += dy * share;
    return share === 1;
  }

  /** Every grump near the Wichtel stands still, but for the boss, a nutcracker row and one in the middle of its leap or dash. */
  private hush(w: Wichtel, horde: Horde) {
    if (!this.help(EETU)) return;
    this.since = 0;
    for (let i = 0; i < MAX; i++) if (hears(w, horde, i)) horde.held[i] = HUSH;
  }
}

const hears = (w: Wichtel, horde: Horde, i: number) =>
  horde.grumpy(i) &&
  horde.kind[i] !== GENERAL &&
  horde.kind[i] !== NUTCRACKER &&
  !rooted(horde.kind[i]) &&
  Math.hypot(horde.x[i] - w.x, horde.y[i] - w.y) < HUSH_REACH;

const CROWDED = 3; // grumps near the Wichtel make Eetu ring: one alone is no trouble

function near(w: Wichtel, horde: Horde) {
  let heard = 0;
  for (let i = 0; i < MAX; i++) if (hears(w, horde, i)) heard++;
  return heard >= CROWDED;
}

/** Whether crumb i lies in the snow within Aino's reach and out of the Wichtel's. */
function wanted(w: Wichtel, { x, y, alive, air }: Crumbs, pull: number, i: number) {
  if (i < 0 || !alive[i] || air[i] > 0) return false;
  const d = Math.hypot(x[i] - w.x, y[i] - w.y);
  return d >= pull && d < FETCH;
}

function nearest(w: Wichtel, crumbs: Crumbs, pull: number) {
  let at = -1;
  let least = Infinity;
  for (let i = 0; i < CRUMBS; i++) {
    if (!wanted(w, crumbs, pull, i)) continue;
    const d = Math.hypot(crumbs.x[i] - w.x, crumbs.y[i] - w.y);
    if (d >= least) continue;
    least = d;
    at = i;
  }
  return at;
}
