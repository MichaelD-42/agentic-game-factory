import { Horde, MARCH, NUTCRACKER, RADIUS, SPEED } from "./horde";
import { ARC, Cookies, Crumbs } from "./cookies";
import { Aura, Cane } from "./glitter";
import { Chimney, DELIVERIES } from "./chimneys";
import type { General } from "./general";
import { PLACES, type Place } from "./places";
import { WAVES, humbug, wave, type Aim } from "./waves";
import { UPGRADES, joyFor, levelUp, tiers, type Tiers, type Upgrade } from "./gifts";
import { Hug } from "./snowball";
import { Bells } from "./bells";
import { pace } from "./carolers";
import { random, type Random } from "./random";
import { SPEED as WALK, walk, wichtel, type Wichtel } from "./walk";
import { PULL } from "./cookies";
import { perks as none, type Perks } from "../home/perks";
import { ELVES } from "../home/elves";

export const COCOA = 5; // bumps the Wichtel takes before he falls asleep
export const SAFE = 1; // s after a bump in which no Humbug costs cocoa
export const BODY = 6; // px: the Wichtel's body for bumps
const FIRST = 3; // Humbugs on the ring when the night starts
export const SHOWER = 12; // crumbs a delivery scatters around the hut; set from the balance sim
export const CHEER = 1; // s after a delivery before a full joy bar opens the cards, so the shower is seen
export const SCATTER = 1.5; // the shower lands out to this times his pull (72 px before the magnet), half of it beyond, so it lies there to be seen
const SHOVE = 240; // px/s a bump knocks the Wichtel back: about 28 px in all
const SETTLE = 0.86; // share of the shove left after each 60 Hz step
const MITTENS = 12; // px of crumb pull each magnet-mitten tier adds
const BOOTS = 10; // px/s each quick-boots tier adds: 5 went unfelt (roast, 2026-12-01)
const CARDS = 3; // cards a level-up offers before the hut's fourth

/** One night's state: the simulation Phaser draws. */
export type Night = {
  wichtel: Wichtel;
  horde: Horde;
  cocoa: number;
  mugs: number; // cocoa at most: 5 plus the hut's warmer cocoa
  pull: number; // px a crumb flies to him from, wider with magnet mittens
  speed: number; // px/s he walks, faster with quick boots
  cards: number; // cards per level-up
  safe: number;
  bumper: number; // the horde slot that cost the last mug
  asleep: boolean;
  spawnIn: number; // s to the next Humbug
  marchIn: number; // s to the next nutcracker row, counted only while the table marches
  wave: number; // the spawn table's row for this minute
  rows: number; // nutcracker rows marched this night
  aim: Aim; // the next row's aim, made once
  ring: number; // px from the Wichtel where Humbugs appear: just outside the view
  rand: Random;
  shoveX: number; // px/s the last bump still pushes the Wichtel
  shoveY: number;
  clock: number; // s since the night began
  cookies: Cookies;
  dropped: Crumbs; // crumbs lying in the snow
  pacified: number; // Humbugs calmed this night
  crumbs: number; // crumbs the Wichtel picked up this night
  aura: Aura;
  cane: Cane;
  hug: Hug;
  bells: Bells;
  pool: readonly Upgrade[]; // upgrades this night may offer
  tiers: Tiers; // each upgrade's tier; 0 for a gift not taken
  level: number;
  joy: number; // crumbs towards the next level-up
  offer: Upgrade[]; // the open level-up's cards; while any is open the night waits
  chimney: Chimney;
  cheer: number; // s left in which a delivery's shower holds back the cards
  general: General;
  won: boolean; // the General is pacified: the night is over
  place: Place; // what sets this night apart: its boss and what its marches send
  pace: number; // his speed's share this step: below 1 while he wades through a caroler's song
};

/** Night `played` (0 for night 1), fresh, with the hut's perks and the gifts of the elves `nights` won have freed; none for the tests and the balance sim. */
export function night(seed: number, ring: number, perks: Perks = none(), nights = 0, played = 0): Night {
  const n: Night = {
    wichtel: wichtel(240, 135),
    horde: new Horde(),
    cocoa: COCOA + perks.cocoa,
    mugs: COCOA + perks.cocoa,
    pull: PULL + MITTENS * perks.magnet,
    speed: WALK + BOOTS * perks.boots,
    cards: CARDS + perks.cards,
    safe: 0,
    bumper: -1,
    asleep: false,
    spawnIn: WAVES[0].gap,
    marchIn: 0,
    wave: 0,
    rows: 0,
    aim: { angle: 0, aside: 0 },
    ring,
    rand: random(seed),
    shoveX: 0,
    shoveY: 0,
    clock: 0,
    cookies: new Cookies(),
    dropped: new Crumbs(),
    pacified: 0,
    crumbs: 0,
    aura: new Aura(),
    cane: new Cane(),
    hug: new Hug(),
    bells: new Bells(),
    pool: UPGRADES.filter((u) => !ELVES.slice(nights).some((elf) => elf.gift === u)),
    tiers: tiers(),
    level: 1,
    joy: 0,
    offer: [],
    chimney: new Chimney(),
    cheer: 0,
    general: PLACES[played].boss(),
    won: false,
    place: PLACES[played],
    pace: 1,
  };
  for (let i = 0; i < FIRST; i++) n.horde.spawn(n.wichtel.x, n.wichtel.y, ring, n.rand);
  return n;
}

/** One fixed step: the Wichtel walks by (mx, my), the horde follows, a touch costs cocoa. */
export function stepNight(n: Night, mx: number, my: number, dt: number) {
  const { wichtel: w, horde } = n;
  if (n.asleep || n.won) {
    horde.fade(dt);
    w.prevX = w.x; // or he is drawn back and forth over his last step
    w.prevY = w.y;
  }
  if (n.won) n.crumbs += n.dropped.sweep(w);
  if (n.asleep || n.won || n.offer.length > 0) return;
  n.clock += dt;
  n.pace = pace(w, horde);
  walk(w, mx, my, dt, n.speed * n.pace);
  w.x += n.shoveX * dt;
  w.y += n.shoveY * dt;
  n.shoveX *= SETTLE;
  n.shoveY *= SETTLE;
  spawn(n, dt);
  horde.step(w.x, w.y, dt, n.ring, n.rand);
  general(n, dt);
  n.pacified += n.cookies.step(w, horde, n.dropped, n.tiers, dt);
  n.pacified += n.aura.step(w, horde, n.dropped, n.tiers.aura, dt);
  n.pacified += n.cane.step(w, horde, n.dropped, n.tiers.cane, dt);
  n.pacified += n.hug.step(w, horde, n.dropped, n.tiers.hug, dt);
  n.pacified += n.bells.step(w, horde, n.dropped, n.tiers.bells, dt);
  const caught = n.dropped.step(w, dt, n.pull);
  n.crumbs += caught;
  n.joy += caught;
  n.safe = Math.max(0, n.safe - dt);
  n.cheer = Math.max(0, n.cheer - dt);
  n.won = n.general.pacified(horde);
  if (n.won) {
    horde.soothe();
    n.safe = 0; // or he stands half-blinked through the win
    return; // the win ends the night on this step: no bump, delivery or cards after it
  }
  bump(n);
  if (!n.asleep) deliver(n, dt); // asleep, no delivery lands unseen
  if (n.asleep || n.cheer > 0 || n.joy < joyFor(n.level)) return;
  n.joy -= joyFor(n.level);
  levelUp(n);
}

/** The General wakes after the last delivery, then runs his pattern. */
function general(n: Night, dt: number) {
  const { general: g, wichtel: w, horde } = n;
  if (g.state === "asleep" && n.chimney.delivered >= DELIVERIES) g.wake(w, horde, n.ring, n.rand);
  g.step(w, horde, dt);
}

/** Steps the chimney; a delivery showers crumbs around the hut. */
function deliver(n: Night, dt: number) {
  if (n.cheer > 0) return; // the next hut waits until this one's flash and shower are seen
  const c = n.chimney;
  const delivered = c.delivered;
  c.step(n.wichtel, n.clock, n.ring, n.rand, dt);
  if (c.delivered === delivered) return;
  n.cheer = CHEER;
  n.dropped.fromX = c.x;
  n.dropped.fromY = c.y;
  for (let i = 0; i < SHOWER; i++) {
    const angle = (i / SHOWER) * Math.PI * 2;
    const d = SCATTER * n.pull * (1 / 3 + (2 / 3) * n.rand());
    n.dropped.drop(c.x + Math.cos(angle) * d, c.y + Math.sin(angle) * d, ARC);
  }
}

/** Takes card k of the open offer and lets the night go on. */
export function pick(n: Night, k: number) {
  const u = n.offer[k];
  n.offer.length = 0;
  if (u === "cocoa") n.cocoa = Math.min(n.cocoa + 1, n.mugs);
  else n.tiers[u]++;
}

/** New Humbugs and nutcracker rows as the spawn table's row for this minute says. */
function spawn(n: Night, dt: number) {
  const { horde, wichtel: w } = n;
  const row = WAVES[(n.wave = wave(n.clock))];
  horde.tough = row.tough;
  n.spawnIn -= dt;
  if (n.spawnIn <= 0) {
    humbug(horde, w, n.ring, n.rand, n.wave);
    n.spawnIn += row.gap;
  }
  if (row.march === 0) return;
  n.marchIn -= dt;
  if (n.marchIn > 0) return;
  n.place.march(n, row.soldiers);
  n.marchIn += row.march;
}

const CROWD = 24; // px around the Wichtel a costly bump clears, so a surrounding crowd can't drain every mug at once
const CLEAR = SAFE * SPEED + BODY + RADIUS; // px a bumped Humbug lands out: it walks the whole safe second back

/** The first touch while not safe costs cocoa, shoves the Wichtel and clears the crowd; while safe, Humbugs just overlap him. */
function bump(n: Night) {
  if (n.safe > 0) return;
  const { horde, wichtel: w, general: g } = n;
  const i = hitter(n);
  const struck = i < 0 && g.strike(w, BODY);
  if (i < 0 && !struck) return;
  const x = struck ? g.hitX : horde.x[i];
  const y = struck ? g.hitY : horde.y[i];
  const d = Math.hypot(x - w.x, y - w.y);
  n.shoveX = d > 0 ? ((w.x - x) / d) * SHOVE : -SHOVE; // away from the Humbug
  n.shoveY = d > 0 ? ((w.y - y) / d) * SHOVE : 0;
  n.cocoa--;
  n.bumper = struck ? g.slot : i;
  n.safe = SAFE;
  if (n.cocoa === 0) n.asleep = true;
  clearCrowd(n);
}

/** The slot that bumps the Wichtel, the charging General before any Humbug beside him; -1 for none. */
function hitter(n: Night) {
  if (touches(n, n.general.slot)) return n.general.slot;
  for (let i = 0; i < n.horde.x.length; i++) if (touches(n, i)) return i;
  return -1;
}

function touches(n: Night, i: number) {
  return n.horde.grumpy(i) && dist(n, i) < BODY + n.horde.radius(i) && n.general.bumps(i);
}

/** A costly bump knocks every grump near the Wichtel out to beyond the cleared ring. The General keeps his pattern and a
 * nutcracker row its line: it marches on and he is shoved through it, so one row costs one mug. */
function clearCrowd(n: Night) {
  const { horde } = n;
  for (let j = 0; j < horde.x.length; j++) {
    if (!horde.grumpy(j) || j === n.general.slot || dist(n, j) >= CROWD) continue;
    if (horde.kind[j] === NUTCRACKER) {
      n.shoveX = (-horde.vx[j] / MARCH) * SHOVE;
      n.shoveY = (-horde.vy[j] / MARCH) * SHOVE;
    } else knock(n, j);
  }
}

function dist(n: Night, i: number) {
  return Math.hypot(n.horde.x[i] - n.wichtel.x, n.horde.y[i] - n.wichtel.y);
}

/** Pushes Humbug i out from the Wichtel to beyond the cleared ring. */
function knock(n: Night, i: number) {
  const { wichtel: w, horde } = n;
  const d = dist(n, i);
  const nx = d > 0 ? (horde.x[i] - w.x) / d : 1;
  const ny = d > 0 ? (horde.y[i] - w.y) / d : 0;
  horde.x[i] = w.x + nx * CLEAR;
  horde.y[i] = w.y + ny * CLEAR;
}
