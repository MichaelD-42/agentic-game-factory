import { DRUMMER, MAX, MILD, SLEEPYHEAD, TIDDLER, type Horde } from "./horde";
import { FROST_LULL, soldiers, spawnGap } from "./frost";
import { enlist } from "./own";
import type { Place } from "./places";
import type { Random } from "./random";
import { PLAIN, drummed, theme, type Theme } from "./themes";
import { visit } from "./arrivals";
import { LATE, WAVES, crest, humbug, side, tide, wave } from "./waves";

/** The part of a night that sends grumps; `Night` fits it, without spawn.ts importing night.ts back. */
type Spawning = Parameters<Place["march"]>[0] & {
  place: Place;
  clock: number;
  spawnIn: number;
  marchIn: number;
  waves: number;
  led: number;
  visitIn: number;
  draw: Random;
  general: { slot: number };
};

// While a boss is awake the fight is his: with the table's minute-four crowd nobody got a cookie through to him (the person's
// call, 2026-12-22).
const HUSHED = 0.7; // how fast the table's gaps run then
const PAIR = 2; // the most a pack has then
const SNORERS = 6; // Sleepyheads about at once at most
const HURRY = 2; // times as fast a spike's packs come while fewer than the table's `least` are about: who clears fast gets more

/** Sets how tough new grumps are: the table's `tough` and the night's own `late`, but mild ones beside a boss. */
function toughen({ horde, wave, place }: Spawning & { wave: number }, tough: number, boss: boolean) {
  horde.tough = boss ? Math.min(tough, MILD) : tough;
  horde.late = boss || wave < LATE ? 100 : place.late;
}

/** A pack of `kind` from one side, some of them the night's own instead; the slot of the first, or -1 in a full pool. */
function bunch(n: Spawning & { wave: number }, count: number, kind: Theme["kind"]) {
  const { horde, wichtel, place } = n;
  const angle = side(wichtel, n.rand, n.wave);
  let first = -1;
  for (let k = 0; k < count; k++) {
    const i = humbug(horde, wichtel, n.ring, angle, k);
    if (i < 0) break;
    if (k === 0) first = i;
    if (place.icy > 0) horde.royal[i] = n.rand() < place.icy ? 1 : 0; // only the castle's draw, so other nights replay
    if (kind === TIDDLER) horde.become(i, kind);
    enlist(horde, i, place, n.clock, n.draw);
  }
  if (kind === SLEEPYHEAD && first >= 0 && horde.about(kind) < SNORERS) horde.become(first, kind);
  return first;
}

/** The first pack of a tide late in the night has a Drummer at its head, unless one still drums. */
function lead(n: Spawning, first: number) {
  const tide = drummed(n.clock);
  if (first < 0 || tide === n.led) return;
  n.led = tide;
  if (n.horde.about(DRUMMER) === 0) n.horde.become(first, DRUMMER);
}

/** How fast the next pack comes nearer: faster while a spike has fewer than `least` grumpy ones about. */
function pressed(horde: Horde, rate: number, least: number) {
  if (rate < 1) return rate; // a breather, or a boss
  let about = 0;
  for (let i = 0; i < MAX; i++) if (horde.grumpy(i)) about++;
  return about < least ? rate * HURRY : rate;
}

/** s to the next pack and how many it has: a theme's packs are bigger or smaller, and `many` times the table's Humbugs come. */
function pack({ gap, pack: plain }: (typeof WAVES)[number], { more, many }: Theme) {
  const count = Math.max(1, plain + more);
  return { count, gap: (gap * count) / plain / many };
}

/** Whether this night has `kind` of the crew: on Frost every night has all. */
const brings = ({ horde, place }: Spawning, kind: number) => horde.frost > 100 || place.crew.includes(kind);

/** The theme of this tide: none beside a boss, nor one whose grump the night does not have. */
function due(n: Spawning, boss: boolean) {
  const now = theme(n.clock);
  return boss || (now.kind === SLEEPYHEAD && !brings(n, SLEEPYHEAD)) ? PLAIN : now;
}

/** The next pack, once its gap at `rate` is over. */
function gather(
  n: Spawning & { wave: number },
  row: (typeof WAVES)[number],
  rate: number,
  boss: boolean,
  dt: number,
) {
  const now = due(n, boss);
  const crowd = boss || n.wave === 0 ? 1 : n.place.crowd / 100;
  n.spawnIn -= dt * crowd * pressed(n.horde, rate, row.least * now.many * crowd);
  if (n.spawnIn > 0) return;
  const { count, gap } = pack(row, now);
  const last = count > 1 && crest(n.clock) ? 1 : 0;
  const first = bunch(n, boss ? Math.min(PAIR, count) : count + last, now.kind);
  if (!boss && brings(n, DRUMMER)) lead(n, first);
  n.spawnIn += spawnGap(n, boss ? row.gap : gap);
}

/** New Humbugs and nutcracker rows as the spawn table's row for this minute says. */
export function spawn(n: Spawning, dt: number) {
  const row = WAVES[(n.wave = wave(n.clock))];
  const frosty = n.horde.frost > 100;
  const boss = n.general.slot >= 0 && !frosty; // Frost keeps its crowd: it is the hard mode
  toughen(n, row.tough, boss);
  const rate = boss ? HUSHED : Math.max(tide(n.clock), frosty ? FROST_LULL : 0);
  gather(n, row, rate, boss, dt);
  visit(n, boss, dt);
  if (row.march === 0 || rate < 1) return; // no row marches in a breather
  n.marchIn -= dt * rate;
  if (n.marchIn > 0) return;
  n.place.march(n, soldiers(n, row.soldiers));
  n.marchIn += row.march;
}
