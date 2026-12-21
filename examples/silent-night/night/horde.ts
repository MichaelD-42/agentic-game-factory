import type { Random } from "./random";
import { SLIDE } from "./walk";
import { aloft, dash, dashing, hop, type Way } from "./acts";

export const MAX = 200; // Humbugs alive at once: the pool, made once
export const SPEED = 40; // px/s: under half the Wichtel's 90, so he can always walk away
export const RADIUS = 6; // px: a Humbug's body for bumps and crowding
export const GRUMP = 4; // grump points before the spawn table's `tough`: two plain cookies
export const HUMBUG = 0;
export const NUTCRACKER = 1; // a wooden toy soldier that marches a straight line in a row
export const NUT_GRUMP = 6; // grump points before `tough`: three plain cookies
export const MARCH = 30; // px/s a nutcracker marches: a third of the Wichtel's walk, so a row can be dodged
export const WOUND = 2; // s a wind-up soldier marches before it stops
export const KEY = 1.5; // s it then stands while its key turns
export const GENERAL = 2; // the night's boss, whichever `General` subclass his night has; general.ts moves him
export const GENERAL_GRUMP = 140; // grump points: a median 20 to 40 s with the boss waking 2:30 to 4:00 (sim, 2026-12-20)
export const CAROLER = 3; // a Humbug in a scarf who stops short of the Wichtel and sings: night 2's grump
export const STOP = 60; // px from the Wichtel a caroler stands to sing
export const SNOWBALLER = 4; // a Humbug in a bobble toque who stops short of the Wichtel and lobs snowballs: night 3's grump
export const THROW = 100; // px from the Wichtel a snowball grump stands to throw
export const JUMPER = 5; // a Humbug in a hare hood that hops at the Wichtel: night 1's own (acts.ts)
export const CHARGER = 6; // a Humbug on a sledge that takes aim and dashes past him: night 2's own (acts.ts)
export const SHOOTER = 7; // a tin soldier who stops short of him and fires corks: night 4's own (poppers.ts)
export const POP = 120; // px from the Wichtel he stands to fire
export const ICER = 8; // a guard who stops THROW px short of him and lobs ice: night 5's own (icers.ts)
export const GOLDEN = 9; // a big golden Humbug who carries Santa's lost sack (finds.ts)
export const CALM = 2.5; // s a calmed Humbug waddles off before its slot frees
const AWAY = 30; // px/s a calmed Humbug waddles away from the Wichtel
const FLASH = 0.1; // s a Humbug flashes white after a hit
const GRUMPS = [GRUMP, NUT_GRUMP, GENERAL_GRUMP, GRUMP, GRUMP, GRUMP, GRUMP, GRUMP, GRUMP, 40]; // by kind
const RADII = [RADIUS, RADIUS, 0, RADIUS, RADIUS, RADIUS, RADIUS, RADIUS, RADIUS, 10]; // by kind; the boss's is `big`
const STOPS = [0, 0, 0, STOP, THROW, 0, 0, POP, THROW, 0]; // by kind: px from the Wichtel it stands, 0 for one that walks into him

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
  readonly act = new Float32Array(MAX); // s into a jumper's or a charger's act; 0 before it
  count = 0;
  private readonly way: Way = { ux: 0, uy: 0, d: 0 }; // reused each step
  big = 14; // px: the boss's body, half his width, set as he wakes
  least = 0; // grump points the boss keeps through any hit: a bar falls only so fast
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

  /** A new grump's grump points by its kind: a boss's own, else its kind's and the spawn table's, more by `late` and on Frost, each rounded up. */
  points(kind: number) {
    if (kind === GENERAL) return GRUMPS[kind];
    const plain = Math.ceil(((GRUMPS[kind] + this.tough) * this.late) / 100);
    return Math.ceil((plain * this.frost) / 100);
  }

  /** Whether wind-up soldier i stands still while its key turns. */
  turning(i: number) {
    return this.wind[i] >= WOUND;
  }

  /** Slot i's body for hits and bumps. */
  radius(i: number) {
    return this.kind[i] === GENERAL ? this.big : RADII[this.kind[i]];
  }

  /** Whether jumper i is in the air: it bumps no one until it lands. */
  aloft(i: number) {
    return this.kind[i] === JUMPER && this.calm[i] === 0 && aloft(this.act[i]);
  }

  /** Whether slot i keeps its line through a crowd: the boss, a jumper in the air and a dashing charger. */
  private steady(i: number) {
    if (this.kind[i] === GENERAL) return true;
    return this.calm[i] === 0 && (this.aloft(i) || (this.kind[i] === CHARGER && dashing(this.act[i])));
  }

  /** Whether slot i stands still this step; one in the middle of its leap or dash ends that first. */
  private holds(i: number, dt: number) {
    if (this.held[i] === 0 || this.steady(i)) return false;
    this.held[i] = Math.max(0, this.held[i] - dt);
    return true;
  }

  /** Jumper's or charger's step; false for every other grump, and for a charger still walking in. */
  private acts(i: number, dt: number) {
    if (this.kind[i] === CHARGER) return dash(this, i, this.way, dt);
    if (this.kind[i] !== JUMPER) return false;
    hop(this, i, this.way, dt);
    return true;
  }

  /** A grumpy Humbug alive at i: the one cookies aim at and bumps come from. */
  grumpy(i: number) {
    return this.alive[i] === 1 && this.calm[i] === 0;
  }

  /** A hit of `points` on grumpy Humbug i; true when that hit calmed it. */
  hit(i: number, points = 1) {
    this.flash[i] = FLASH;
    const least = this.kind[i] === GENERAL ? Math.min(this.least, this.grump[i]) : 0;
    this.grump[i] = Math.max(least, this.grump[i] - points);
    if (this.grump[i] > 0) return false;
    this.calm[i] = CALM;
    return true;
  }

  /** Every grumpy Humbug waddles at (tx, ty), an Ice Humbug sliding on `ice`, every grumpy nutcracker marches its line,
   * every calm one walks away; crowds push apart; a Humbug left far behind returns to the ring, a nutcracker far past
   * leaves the pool. */
  step(tx: number, ty: number, dt: number, ring: number, rand: Random) {
    const { x, y, alive, calm } = this;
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
      if (calm[i] > 0) this.waddleOff(i, dx / d, dy / d, dt);
      else if (this.holds(i, dt)) continue;
      else if (this.kind[i] === NUTCRACKER) this.march(i, dx / d, dy / d, dt);
      else if (this.kind[i] === GENERAL || d <= STOPS[this.kind[i]])
        continue; // he sings, throws or fires where he stands
      else if (this.acts(i, dt)) continue;
      else if (this.royal[i]) this.slide(i, (dx / d) * walk, (dy / d) * walk, dt);
      else {
        x[i] += (dx / d) * walk * dt;
        y[i] += (dy / d) * walk * dt;
      }
      if (d > 2 * ring) this.away(i, tx, ty, ring, rand);
    }
    this.spread();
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
    if (this.kind[i] === NUTCRACKER) return this.free(i);
    const angle = rand() * Math.PI * 2;
    this.x[i] = tx + Math.cos(angle) * ring;
    this.y[i] = ty + Math.sin(angle) * ring;
    this.vx[i] = this.vy[i] = this.act[i] = 0; // an Ice Humbug, a jumper and a charger start afresh
  }

  /** An Ice Humbug's step at (wx, wy) px/s: on ice its velocity eases there over SLIDE s, as the Wichtel's does, so it
   * overshoots when he steps aside; off it, at once. */
  private slide(i: number, wx: number, wy: number, dt: number) {
    const ex = wx - this.vx[i];
    const ey = wy - this.vy[i];
    const share = this.ice(this.x[i], this.y[i])
      ? Math.min(1, (SPEED * dt) / SLIDE / (Math.hypot(ex, ey) || 1))
      : 1;
    this.vx[i] += ex * share;
    this.vy[i] += ey * share;
    this.x[i] += this.vx[i] * dt;
    this.y[i] += this.vy[i] * dt;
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
    this.x[i] -= nx * AWAY * dt;
    this.y[i] -= ny * AWAY * dt;
    this.calm[i] = Math.max(0, this.calm[i] - dt);
    if (this.calm[i] === 0) this.free(i);
  }

  private free(i: number) {
    this.alive[i] = 0;
    this.count--;
  }

  /** Pushes every overlapping pair apart by half the overlap each. */
  private spread() {
    const { alive } = this;
    for (let i = 0; i < MAX; i++) {
      if (!alive[i]) continue;
      for (let j = i + 1; j < MAX; j++) {
        if (alive[j]) this.part(i, j);
      }
    }
  }

  /** Slots i and j, (dx, dy) from i to j, overlap: both give way by half, or one for both. */
  private push(i: number, j: number, dx: number, dy: number) {
    const { x, y } = this;
    const d = Math.hypot(dx, dy);
    const apart = this.radius(i) + this.radius(j);
    // The General and a dashing charger are not pushed: they keep the line their warning showed, and the grump gives way for both.
    const gi = this.steady(i);
    const gj = this.steady(j);
    if ((gi && gj) || this.aloft(i) || this.aloft(j)) return; // a jumper passes over them
    const push = apart - d;
    const pi = gi ? 0 : gj ? push : push / 2;
    const pj = gj ? 0 : gi ? push : push / 2;
    const nx = d > 0 ? dx / d : 1; // exactly on top of each other: part sideways
    const ny = d > 0 ? dy / d : 0;
    x[i] -= nx * pi;
    y[i] -= ny * pi;
    x[j] += nx * pj;
    y[j] += ny * pj;
  }

  private part(i: number, j: number) {
    const { x, y } = this;
    const dx = x[j] - x[i];
    const dy = y[j] - y[i];
    const apart = this.radius(i) + this.radius(j);
    if (Math.abs(dx) >= apart || Math.abs(dy) >= apart) return; // most pairs: hypot on each took half the step
    if (Math.hypot(dx, dy) < apart) this.push(i, j, dx, dy);
  }
}
