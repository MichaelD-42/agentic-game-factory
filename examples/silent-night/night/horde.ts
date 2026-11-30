import type { Random } from "./random";

export const MAX = 200; // Humbugs alive at once: the pool, made once
export const SPEED = 40; // px/s: under half the Wichtel's 90, so he can always walk away
export const RADIUS = 6; // px: a Humbug's body for bumps and crowding
export const GRUMP = 4; // grump points: two plain cookies calm a Humbug; shortcut: tuned with the spawn stopgap, retune in quest 6
export const CALM = 2.5; // s a calmed Humbug waddles off before its slot frees
const AWAY = 30; // px/s a calmed Humbug waddles away from the Wichtel
const FLASH = 0.1; // s a Humbug flashes white after a hit

/** The Humbugs, pure TypeScript: a fixed pool in typed arrays, so a step allocates nothing. */
export class Horde {
  readonly x = new Float32Array(MAX);
  readonly y = new Float32Array(MAX);
  readonly alive = new Uint8Array(MAX);
  readonly grump = new Uint8Array(MAX); // grump points left before it smiles
  readonly calm = new Float32Array(MAX); // s left waddling off; 0 while grumpy
  readonly flash = new Float32Array(MAX); // s left of its hit flash
  count = 0;

  /** A new Humbug at a random point on the ring around (cx, cy); false when the pool is full. */
  spawn(cx: number, cy: number, ring: number, rand: Random) {
    const angle = rand() * Math.PI * 2;
    return this.spawnAt(cx + Math.cos(angle) * ring, cy + Math.sin(angle) * ring);
  }

  spawnAt(x: number, y: number) {
    const i = this.alive.indexOf(0);
    if (i < 0) return false;
    this.x[i] = x;
    this.y[i] = y;
    this.alive[i] = 1;
    this.grump[i] = GRUMP;
    this.calm[i] = 0;
    this.flash[i] = 0;
    this.count++;
    return true;
  }

  /** A grumpy Humbug alive at i: the one cookies aim at and bumps come from. */
  grumpy(i: number) {
    return this.alive[i] === 1 && this.calm[i] === 0;
  }

  /** A hit of `points` on grumpy Humbug i; true when that hit calmed it. */
  hit(i: number, points = 1) {
    this.flash[i] = FLASH;
    this.grump[i] = Math.max(0, this.grump[i] - points);
    if (this.grump[i] > 0) return false;
    this.calm[i] = CALM;
    return true;
  }

  /** Every grumpy Humbug waddles at (tx, ty), every calm one away; crowds push apart; a grump left far behind returns to the ring. */
  step(tx: number, ty: number, dt: number, ring: number, rand: Random) {
    const { x, y, alive, calm, flash } = this;
    for (let i = 0; i < MAX; i++) {
      if (!alive[i]) continue;
      flash[i] = Math.max(0, flash[i] - dt);
      const dx = tx - x[i];
      const dy = ty - y[i];
      const d = Math.hypot(dx, dy) || 1;
      if (calm[i] > 0) {
        this.waddleOff(i, dx / d, dy / d, dt);
        continue;
      }
      if (d > 2 * ring) {
        const angle = rand() * Math.PI * 2;
        x[i] = tx + Math.cos(angle) * ring;
        y[i] = ty + Math.sin(angle) * ring;
        continue;
      }
      x[i] += (dx / d) * SPEED * dt;
      y[i] += (dy / d) * SPEED * dt;
    }
    this.spread();
  }

  private waddleOff(i: number, nx: number, ny: number, dt: number) {
    this.x[i] -= nx * AWAY * dt;
    this.y[i] -= ny * AWAY * dt;
    this.calm[i] = Math.max(0, this.calm[i] - dt);
    if (this.calm[i] > 0) return;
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

  private part(i: number, j: number) {
    const { x, y } = this;
    const dx = x[j] - x[i];
    const dy = y[j] - y[i];
    const d = Math.hypot(dx, dy);
    if (d >= 2 * RADIUS) return;
    const push = (2 * RADIUS - d) / 2;
    const nx = d > 0 ? dx / d : 1; // exactly on top of each other: part sideways
    const ny = d > 0 ? dy / d : 0;
    x[i] -= nx * push;
    y[i] -= ny * push;
    x[j] += nx * push;
    y[j] += ny * push;
  }
}
