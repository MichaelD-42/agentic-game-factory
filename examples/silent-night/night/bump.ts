import { MARCH, NUTCRACKER, RADIUS, SPEED, rooted, type Horde } from "./horde";
import type { General } from "./general";
import { SHIELDED, type Company } from "./company";
import type { Wichtel } from "./walk";

/** Grumps who send something at the Wichtel from afar, as `Throwers`. */
type Sender = { strike: (w: Wichtel, body: number) => boolean; hitX: number; hitY: number };

/** The part of a night a bump reads and changes: `Night` itself would import night.ts back, a cycle. */
export type Bumped = {
  horde: Horde;
  wichtel: Wichtel;
  company: Company;
  general: General;
  senders: readonly Sender[];
  safe: number;
  cocoa: number;
  bumper: number;
  shoveX: number;
  shoveY: number;
  asleep: boolean;
  wakes: number; // times he still wakes with every mug full instead of falling asleep
  mugs: number;
};

export const SAFE = 1.5; // s after a bump in which no Humbug costs cocoa: at 1 s the person's children lost mug after mug (2026-12-21)
const WAKE = 3; // s a cosy wake-up keeps him safe, to find his feet
export const BODY = 6; // px: the Wichtel's body for bumps
const SHOVE = 240; // px/s a bump knocks the Wichtel back: about 28 px in all
const CROWD = 24; // px around the Wichtel a costly bump clears, so a surrounding crowd can't drain every mug at once
const CLEAR = SAFE * SPEED + BODY + RADIUS; // px a bumped Humbug lands out: it walks the whole safe time back

/** The first touch while not safe costs cocoa, shoves the Wichtel and clears the crowd; while safe, Humbugs just overlap him.
 * A grump's touch comes first, then what the boss sent, then what a grump threw or fired. */
export function bump(n: Bumped) {
  if (n.safe > 0) return;
  const { horde, wichtel: w, general: g } = n;
  const i = hitter(n);
  if (i >= 0) hit(n, horde.x[i], horde.y[i], i);
  else if (g.strike(w, BODY)) hit(n, g.hitX, g.hitY, g.slot);
  else
    for (const s of n.senders)
      if (s.strike(w, BODY)) {
        hit(n, s.hitX, s.hitY, -1);
        return;
      }
}

/** A mug lost, unless Lumi's shield holds, to what reached him from (x, y), sent by slot `by` (-1 for what a grump threw or fired): he is shoved away from it. */
function hit(n: Bumped, x: number, y: number, by: number) {
  const w = n.wichtel;
  const d = Math.hypot(x - w.x, y - w.y);
  n.shoveX = d > 0 ? ((w.x - x) / d) * SHOVE : -SHOVE;
  n.shoveY = d > 0 ? ((w.y - y) / d) * SHOVE : 0;
  if (n.company.block()) n.safe = SHIELDED;
  else {
    n.cocoa--;
    n.bumper = by;
    n.safe = SAFE;
    if (n.cocoa === 0) wake(n);
  }
  clearCrowd(n);
}

/** Out of cocoa he falls asleep, unless a cosy night's wake-up is left: then every mug is full again. */
function wake(n: Bumped) {
  if (n.wakes === 0) {
    n.asleep = true;
    return;
  }
  n.wakes--;
  n.cocoa = n.mugs;
  n.safe = WAKE;
}

/** The slot that bumps the Wichtel, the charging General before any Humbug beside him; -1 for none. */
function hitter(n: Bumped) {
  if (touches(n, n.general.slot)) return n.general.slot;
  for (let i = 0; i < n.horde.x.length; i++) if (touches(n, i)) return i;
  return -1;
}

function touches(n: Bumped, i: number) {
  return (
    n.horde.grumpy(i) && !n.horde.aloft(i) && dist(n, i) < BODY + n.horde.radius(i) && n.general.bumps(i)
  );
}

/** A costly bump knocks every grump near the Wichtel out to beyond the cleared ring. The General keeps his pattern and a
 * train or a nutcracker row its line: it marches on and he is shoved through it, so one row costs one mug. */
export function clearCrowd(n: Bumped) {
  const { horde } = n;
  for (let j = 0; j < horde.x.length; j++) {
    if (
      !horde.grumpy(j) ||
      j === n.general.slot ||
      horde.aloft(j) ||
      rooted(horde.kind[j]) ||
      dist(n, j) >= CROWD
    )
      continue;
    if (horde.kind[j] === NUTCRACKER) {
      n.shoveX = (-horde.vx[j] / MARCH) * SHOVE;
      n.shoveY = (-horde.vy[j] / MARCH) * SHOVE;
    } else knock(n, j);
  }
}

function dist(n: Bumped, i: number) {
  return Math.hypot(n.horde.x[i] - n.wichtel.x, n.horde.y[i] - n.wichtel.y);
}

/** Pushes Humbug i out from the Wichtel to beyond the cleared ring. */
function knock(n: Bumped, i: number) {
  const { wichtel: w, horde } = n;
  const d = dist(n, i);
  const nx = d > 0 ? (horde.x[i] - w.x) / d : 1;
  const ny = d > 0 ? (horde.y[i] - w.y) / d : 0;
  horde.x[i] = w.x + nx * CLEAR;
  horde.y[i] = w.y + ny * CLEAR;
  horde.act[i] = 0; // a jumper crouches and a charger aims again, so the warning shows its new line
}
