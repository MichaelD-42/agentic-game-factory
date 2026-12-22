import type { Random } from "./random";
import { spread } from "./crowding";
import {
  APPLE,
  AWAY,
  BISCUIT,
  CALM,
  CHARGER,
  DRUMMER,
  DRUMMING,
  ENGINE,
  FIR,
  FLASH,
  GAITS,
  GENERAL,
  GINGER,
  GOSLING,
  GRUMPS,
  HUMBUG,
  HURRIES,
  JACK,
  JUMPER,
  KEY,
  MARCH,
  MAX,
  MILD,
  NUTCRACKER,
  RADII,
  SPEED,
  SPRUNG,
  STOPS,
  TIMES,
  WAGON,
  WOUND,
  meek,
  rooted,
} from "./kinds";
import { roll, rolling } from "./apples";
import { lurk } from "./firs";
import { popped, visits } from "./visitors";
import { closeUp, crumble, depart } from "./partings";
import { aloft, dash, dashing, hop, slide, type Way } from "./acts";

export * from "./kinds";

/** The Humbugs, pure TypeScript: a fixed pool in typed arrays, so a step allocates nothing. */
export class Horde {
  readonly x = new Float32Array(MAX);
  readonly y = new Float32Array(MAX);
  readonly alive = new Uint8Array(MAX);
  readonly grump = new Uint16Array(MAX); // grump points left before it smiles
  readonly calm = new Float32Array(MAX); // s left waddling off; 0 while grumpy
  readonly full = new Uint16Array(MAX); // grump points it started with
  readonly flash = new Float32Array(MAX); // s left of its hit flash
  readonly kind = new Uint8Array(MAX); // HUMBUG, NUTCRACKER and so on
  readonly vx = new Float32Array(MAX); // px/s a nutcracker marches; 0 for a Humbug
  readonly vy = new Float32Array(MAX);
  readonly wind = new Float32Array(MAX); // s into a wind-up soldier's march and stop; -1 for one that never stops
  readonly held = new Float32Array(MAX); // s left standing still: Eetu's bells stopped it
  readonly royal = new Uint8Array(MAX); // in the King's colours: an Ice Humbug that slides on ice, a Guard who turns to the Wichtel
  readonly head = new Int16Array(MAX); // the slot of a gosling's mother, a wagon's engine, an engine itself
  readonly ahead = new Int16Array(MAX); // the slot a gosling walks behind; how many wagons ahead a wagon is
  readonly act = new Float32Array(MAX); // s into a jumper's or a charger's act; 0 before it
  count = 0;
  broken = 0; // gingerbread men broken this night, and where the last one was
  brokeX = 0;
  brokeY = 0;
  private readonly way: Way = { ux: 0, uy: 0, d: 0 }; // reused each step
  big = 14; // px: the boss's body, half his width, set as he wakes
  least = 0; // grump points the boss keeps through any hit: a bar falls only so fast
  drum = -1; // the slot the night's last Drummer came in
  dizzy = -1; // the General's slot while he stands dizzy: a throw aims at him first
  wound = false; // new soldiers are wind-up ones: they march WOUND s, stand KEY s while their keys turn, and march again
  crowned = false; // new grumps are in the King's colours
  ice: (x: number, y: number) => boolean = () => false; // where an Ice Humbug slides: the night's ice
  pace = 1; // the share of SPEED its Humbugs walk at, by the night's place; what marches, jumps or dashes keeps its own
  late = 100; // percent: new grumps' points from 2:00 on, by the night's place, rounded up; the General's aside
  tough = 0; // grump points new grumps have beyond their kind's, by the spawn table; the General none
  frost = 100; // percent: new grumps' points, rounded up, the General's aside: FROST_POINTS on a night played on Frost

  /** A new grump at a random point on the ring around (cx, cy); its slot, or -1 when the pool is full. */
  spawn(cx: number, cy: number, ring: number, rand: Random, kind = HUMBUG) {
    const angle = rand() * Math.PI * 2;
    return this.spawnAt(cx + Math.cos(angle) * ring, cy + Math.sin(angle) * ring, kind);
  }

  spawnAt(x: number, y: number, kind = HUMBUG, vx = 0, vy = 0) {
    const i = this.alive.indexOf(0);
    if (i < 0) return -1;
    this.x[i] = x;
    this.y[i] = y;
    this.alive[i] = 1;
    this.kind[i] = kind;
    this.vx[i] = vx;
    this.vy[i] = vy;
    this.wind[i] = kind === NUTCRACKER && this.wound ? 0 : -1;
    this.royal[i] = this.crowned ? 1 : 0;
    this.full[i] = this.points(kind);
    this.grump[i] = this.full[i];
    this.calm[i] = 0;
    this.act[i] = 0;
    this.held[i] = 0;
    this.flash[i] = 0;
    this.count++;
    return i;
  }

  /** A new grump's grump points by its kind: a boss's and the smallest ones' own, else its kind's and the spawn table's, more by `late` and on Frost, each rounded up. */
  points(kind: number) {
    if (kind === GENERAL || meek(kind)) return GRUMPS[kind];
    const plain = Math.ceil(((TIMES[kind] ?? 1) * (GRUMPS[kind] + this.tough) * this.late) / 100);
    return Math.ceil((plain * this.frost) / 100);
  }

  /** Whether wind-up soldier i stands still while its key turns. */
  turning(i: number) {
    return this.wind[i] >= WOUND;
  }

  /** Slot i's body for hits and bumps. */
  radius(i: number) {
    if (this.kind[i] === JACK && popped(this.act[i])) return SPRUNG;
    return this.kind[i] === GENERAL ? this.big : RADII[this.kind[i]];
  }

  /** Whether jumper i is in the air: it bumps no one until it lands. */
  aloft(i: number) {
    return this.kind[i] === JUMPER && this.calm[i] === 0 && aloft(this.act[i]);
  }

  /** Whether slot i keeps its line through a crowd: the boss, a train, a box, a jumper in the air, a dashing charger and a rolling apple. */
  steady(i: number) {
    if (this.kind[i] === GENERAL || rooted(this.kind[i])) return true;
    return this.calm[i] === 0 && (this.aloft(i) || this.darts(i));
  }

  private darts(i: number) {
    if (this.kind[i] === APPLE) return rolling(this.act[i]);
    return this.kind[i] === CHARGER && dashing(this.act[i]);
  }

  /** Whether slot i stands still this step; one in the middle of its leap or dash ends that first. */
  private holds(i: number, dt: number) {
    if (this.held[i] === 0 || this.steady(i)) return false;
    this.held[i] = Math.max(0, this.held[i] - dt);
    return true;
  }

  /** The step of a grump that does more than walk; false for every other, a charger or an apple walking in and a fir awake. */
  private acts(i: number, dt: number) {
    if (this.kind[i] === FIR) return lurk(this, i, this.way, dt);
    if (this.kind[i] === APPLE) return roll(this, i, this.way, dt);
    if (this.kind[i] >= JACK && this.kind[i] <= WAGON) return visits(this, i, this.way, dt);
    if (this.kind[i] === CHARGER) return dash(this, i, this.way, dt);
    if (this.kind[i] !== JUMPER) return false;
    hop(this, i, this.way, dt);
    return true;
  }

  /** Whether a grumpy Drummer is near enough to slot i to hurry it. */
  private hurried(i: number) {
    const k = this.drum;
    if (k < 0 || this.kind[k] !== DRUMMER || !this.grumpy(k)) return false;
    return Math.hypot(this.x[i] - this.x[k], this.y[i] - this.y[k]) < DRUMMING;
  }

  /** Slot i's fresh Humbug is one of `kind` instead. */
  become(i: number, kind: number) {
    this.kind[i] = kind;
    this.full[i] = this.grump[i] = this.points(kind);
    this.royal[i] = 0;
    if (kind === DRUMMER) this.drum = i;
  }

  /** Grumpy ones of `kind` about. */
  about(kind: number) {
    let count = 0;
    for (let i = 0; i < MAX; i++) if (this.kind[i] === kind && this.grumpy(i)) count++;
    return count;
  }

  /** A grumpy Humbug alive at i: the one cookies aim at and bumps come from. */
  grumpy(i: number) {
    return this.alive[i] === 1 && this.calm[i] === 0;
  }

  /** A hit of `points` on grumpy Humbug i, or for a wagon on its engine; true when that hit calmed it. */
  hit(slot: number, points = 1) {
    const i = this.kind[slot] === WAGON ? this.head[slot] : slot;
    if (slot !== i) this.flash[slot] = FLASH; // the wagon he hit flashes with its engine
    if (this.kind[i] === BISCUIT && this.flash[i] > FLASH) return false;
    this.flash[i] = FLASH;
    const least = this.kind[i] === GENERAL ? Math.min(this.least, this.grump[i]) : 0;
    this.grump[i] = Math.max(least, this.grump[i] - points);
    if (this.grump[i] > 0) return false;
    if (this.kind[i] === GINGER) crumble(this, i);
    else this.calm[i] = CALM;
    closeUp(this, i);
    return true;
  }

  /** Every grumpy Humbug waddles at (tx, ty), an Ice Humbug sliding on `ice`, every grumpy nutcracker marches its line,
   * every calm one walks away; crowds push apart; a Humbug left far behind returns to the ring, a nutcracker far past
   * leaves the pool. */
  step(tx: number, ty: number, dt: number, ring: number, rand: Random) {
    const { x, y, alive } = this;
    const walk = SPEED * this.pace;
    this.fade(dt);
    for (let i = 0; i < MAX; i++) {
      if (!alive[i]) continue;
      const dx = tx - x[i];
      const dy = ty - y[i];
      const d = Math.hypot(dx, dy) || 1;
      this.way.ux = dx / d;
      this.way.uy = dy / d;
      this.way.d = d;
      if (this.strides(i, walk, dt) && d > 2 * ring) this.away(i, tx, ty, ring, rand);
    }
    spread(this);
  }

  /** Slot i's own step along `way`; false for one that stands, acts or is calm, which never returns to the ring. */
  private strides(i: number, walk: number, dt: number) {
    const { ux, uy, d } = this.way;
    if (this.calm[i] > 0) this.waddleOff(i, ux, uy, dt);
    if (!this.grumpy(i) || this.holds(i, dt)) return false;
    if (this.kind[i] === NUTCRACKER) this.march(i, ux, uy, dt);
    else if (this.kind[i] === GENERAL || d <= STOPS[this.kind[i]])
      return false; // he sings, throws or fires where he stands
    else if (this.acts(i, dt)) return this.kind[i] >= JACK;
    else if (this.royal[i]) slide(this, i, ux * walk, uy * walk, dt);
    else {
      const own = walk * GAITS[this.kind[i]] * (this.hurried(i) ? HURRIES : 1) * dt;
      this.x[i] += ux * own;
      this.y[i] += uy * own;
    }
    return true;
  }

  /** Nutcracker i marches its line, or stands while its key turns; a Guard whose key stops turns to march at the Wichtel,
   * the way (ux, uy) from it. */
  private march(i: number, ux: number, uy: number, dt: number) {
    const turned = this.turning(i);
    if (this.wind[i] >= 0) this.wind[i] = (this.wind[i] + dt) % (WOUND + KEY);
    if (turned && !this.turning(i) && this.royal[i]) {
      this.vx[i] = ux * MARCH;
      this.vy[i] = uy * MARCH;
    }
    if (this.turning(i)) return;
    this.x[i] += this.vx[i] * dt;
    this.y[i] += this.vy[i] * dt;
  }

  /** Slot i, past twice the ring from the Wichtel at (tx, ty): a grumpy nutcracker leaves the pool, a grumpy Humbug comes
   * back on the ring. */
  private away(i: number, tx: number, ty: number, ring: number, rand: Random) {
    if (!this.grumpy(i) || this.kind[i] === GENERAL) return;
    if (this.kind[i] === GOSLING || this.kind[i] === WAGON) return; // where its leader goes, it goes
    if (this.kind[i] === NUTCRACKER) return this.free(i);
    if (this.kind[i] === ENGINE) return depart(this, i);
    const angle = rand() * Math.PI * 2;
    this.x[i] = tx + Math.cos(angle) * ring;
    this.y[i] = ty + Math.sin(angle) * ring;
    this.vx[i] = this.vy[i] = this.act[i] = 0; // an Ice Humbug, a jumper and a charger start afresh
  }

  /** As a boss wakes, every other grump turns mild, but on Frost. */
  mellow() {
    if (this.frost > 100) return;
    for (let i = 0; i < MAX; i++)
      if (this.kind[i] !== GENERAL) this.grump[i] = Math.min(this.grump[i], GRUMPS[this.kind[i]] + MILD);
  }

  /** A won night calms every grump still about; none drops a crumb for it. */
  soothe() {
    for (let i = 0; i < MAX; i++) if (this.grumpy(i)) this.calm[i] = CALM;
  }

  /** Hit flashes fade, also on a stopped night, so its last hit flashes and does not stay white. */
  fade(dt: number) {
    for (let i = 0; i < MAX; i++) this.flash[i] = Math.max(0, this.flash[i] - dt);
  }

  private waddleOff(i: number, nx: number, ny: number, dt: number) {
    const speed = rooted(this.kind[i]) ? 0 : AWAY;
    this.x[i] -= nx * speed * dt;
    this.y[i] -= ny * speed * dt;
    this.calm[i] = Math.max(0, this.calm[i] - dt);
    if (this.calm[i] === 0) this.free(i);
  }

  free(i: number) {
    this.alive[i] = 0;
    this.count--;
  }
}
