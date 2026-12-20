import { Horde } from "./horde";
import { bump } from "./bump";
import { ARC, Cookies, Crumbs, PULL } from "./cookies";
import { Aura, Cane } from "./glitter";
import { Chimney, DELIVERIES, offBelts } from "./chimneys";
import type { General } from "./general";
import { PLACES, type Place } from "./places";
import { LATE, WAVES, humbug, wave, type Aim } from "./waves";
import { soldiers, spawnGap } from "./frost";
import { joyFor, levelUp, passives, tiers, type Tiers, type Upgrade } from "./gifts";
import { Hug } from "./snowball";
import { Bells } from "./bells";
import { Icicle } from "./icicle";
import { Toy } from "./toy";
import { Baubles } from "./baubles";
import { Star } from "./star";
import { Reindeer } from "./reindeer";
import { pace } from "./carolers";
import type { Throwers } from "./throwers";
import type { Poppers } from "./poppers";
import type { Icers } from "./icers";
import { enlist, senders } from "./own";
import { random, type Random } from "./random";
import { SPEED as WALK, START, walk, wichtel, type Wichtel } from "./walk";
import { perks as none, type Perks } from "../home/perks";
import { offered } from "../home/pool";
import { carry } from "./belts";
import { Company } from "./company";

export const COCOA = 5; // bumps the Wichtel takes before he falls asleep
const FIRST = 3; // Humbugs on the ring when the night starts
export const SHOWER = 12; // crumbs a delivery scatters around the hut; set from the balance sim
export const CHEER = 1; // s after a delivery before a full joy bar opens the cards, so the shower is seen
export const SCATTER = 1.5; // the shower lands out to this times his pull (72 px before the magnet), half of it beyond, so it lies there to be seen
const SETTLE = 0.86; // share of the shove left after each 60 Hz step
const MITTENS = 12; // px of crumb pull each magnet-mitten tier adds
const BOOTS = 10; // px/s each quick-boots tier adds: 5 went unfelt (roast, 2026-12-01)
const CARDS = 3; // cards a level-up offers before the hut's fourth
const BANISHES = 2; // Banishes a night before the hut's perk

/** One night's state: the simulation Phaser draws. */
export type Night = {
  wichtel: Wichtel;
  company: Company; // the freed elves who come along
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
  draw: Random; // picks the night's own grumps, apart from `rand`, so they never change which cards it deals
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
  icicle: Icicle;
  toy: Toy;
  baubles: Baubles;
  star: Star;
  reindeer: Reindeer;
  pool: readonly Upgrade[]; // upgrades this night may offer; a Banish takes one out
  banishes: number; // Banishes left this night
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
  throwers: Throwers; // the snowball grumps' throws
  poppers: Poppers; // the tin soldiers' corks
  icers: Icers; // the ice guards' throws and the patches they leave
  senders: readonly Throwers[]; // all three
  waves: number; // percent of the spawn table's Humbug rate and soldiers: more on Frost (frost.ts)
};

/** Night `played` (0 for night 1), fresh, with the hut's perks and the gifts of the elves `nights` won have freed; none for the tests and the balance sim. */
export function night(seed: number, ring: number, perks: Perks = none(), nights = 0, played = 0): Night {
  const n: Night = {
    wichtel: wichtel(...START),
    company: new Company(nights),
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
    draw: random(~seed),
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
    icicle: new Icicle(),
    toy: new Toy(),
    baubles: new Baubles(),
    star: new Star(),
    reindeer: new Reindeer(ring),
    pool: offered(perks, nights),
    banishes: BANISHES + perks.banish,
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
    ...senders(),
    waves: 100,
  };
  n.dropped.rand = n.rand;
  n.horde.wound = n.place.wound;
  n.horde.ice = n.place.ice;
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
  if (n.won) n.crumbs += n.dropped.sweep(w) + n.company.give();
  if (n.asleep || n.won || n.offer.length > 0) return;
  n.clock += dt;
  n.pace = pace(w, horde);
  w.ice = n.icers.slides(w, n.place.ice);
  walk(w, mx, my, dt, n.speed * n.pace * passives(w, n.dropped, n.tiers));
  w.x += n.shoveX * dt;
  w.y += n.shoveY * dt;
  n.shoveX *= SETTLE;
  n.shoveY *= SETTLE;
  spawn(n, dt);
  foes(n, dt);
  general(n, dt);
  n.pacified += n.cookies.step(w, horde, n.dropped, n.tiers, dt);
  n.pacified += n.aura.step(w, horde, n.dropped, n.tiers, dt);
  n.pacified += n.cane.step(w, horde, n.dropped, n.tiers, dt);
  n.pacified += n.hug.step(w, horde, n.dropped, n.tiers, dt);
  n.pacified += n.bells.step(w, horde, n.dropped, n.tiers, dt);
  n.pacified += n.icicle.step(w, horde, n.dropped, n.tiers, dt);
  n.pacified += n.toy.step(w, horde, n.dropped, n.tiers, dt);
  n.pacified += n.baubles.step(w, horde, n.dropped, n.tiers, dt);
  n.pacified += n.star.step(w, horde, n.dropped, n.tiers, dt);
  n.pacified += n.reindeer.step(w, horde, n.dropped, n.tiers, dt);
  const caught = n.dropped.step(w, dt, n.pull) + n.company.step(n, dt);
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

/** The grumps move, are carried by the factory's belts, and throw and fire. */
function foes({ wichtel: w, horde, ring, rand, place, senders }: Night, dt: number) {
  horde.step(w.x, w.y, dt, ring, rand);
  carry(w, horde, place.belt, dt);
  for (const s of senders) s.step(w, horde, dt);
}

/** Whether the boss, by his charge or what he sent, cost the last mug. */
export function byBoss(n: Night) {
  return n.general.slot >= 0 && n.bumper === n.general.slot; // both are -1 for a snowball grump's hit before he wakes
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
  const { delivered, lit } = c;
  c.step(n.wichtel, n.clock, n.ring, n.rand, dt);
  if (c.lit && !lit) offBelts(c, n.place.belt);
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
  horde.late = n.wave < LATE ? 100 : n.place.late;
  n.spawnIn -= dt;
  if (n.spawnIn <= 0) {
    const i = humbug(horde, w, n.ring, n.rand, n.wave);
    if (i >= 0 && n.place.icy > 0) horde.royal[i] = n.rand() < n.place.icy ? 1 : 0; // only the castle's draw, so other nights replay
    if (i >= 0) enlist(horde, i, n.place, n.wave, n.draw);
    n.spawnIn += spawnGap(n, row.gap);
  }
  if (row.march === 0) return;
  n.marchIn -= dt;
  if (n.marchIn > 0) return;
  n.place.march(n, soldiers(n, row.soldiers));
  n.marchIn += row.march;
}
