import { ENGINE, GOOSE, GOSLING, JACK, MAX, SMOKER, WAGON, type Horde } from "./horde";
import type { Random } from "./random";
import { COUPLED, ROW, STEAM } from "./visitors";
import type { Wichtel } from "./walk";
import { tide } from "./waves";

// When a night's visitors come, and from where.

const GOSLINGS = 4;
const WAGONS = 3;
/** The part of a night a visitor comes to; `Night` fits it. */
type Visited = {
  horde: Horde;
  wichtel: Wichtel;
  ring: number;
  draw: Random;
  clock: number;
  visitIn: number;
  place: { visitors: readonly number[] };
};

const FROM = 60; // s: the first minute has none
const EVERY = 15; // s of a spike between two
const MOST: Record<number, number> = { [SMOKER]: 2, [GOOSE]: 1, [ENGINE]: 1, [JACK]: 3 }; // about at once
const AHEAD = Math.PI / 2; // rad: a box stands somewhere before him, or he never meets it

/** One of the place's visitors comes when due, in a spike and not beside a boss. */
export function visit(n: Visited, boss: boolean, dt: number) {
  const { place, horde } = n;
  if (place.visitors.length === 0 || n.clock < FROM || boss || tide(n.clock) < 1) return;
  n.visitIn -= dt;
  if (n.visitIn > 0) return;
  n.visitIn += EVERY;
  const kind = place.visitors[Math.floor(n.draw() * place.visitors.length)];
  if (horde.about(kind) < MOST[kind]) arrive(n, kind);
}

/** `kind` comes in from outside the view, with whoever follows it. */
export function arrive({ horde, wichtel: w, ring, draw }: Omit<Visited, "place">, kind: number) {
  if (kind === ENGINE) return depart(horde, w, ring, draw);
  const moves = w.x !== w.prevX || w.y !== w.prevY;
  const before = kind === JACK && moves;
  const angle = before
    ? Math.atan2(w.y - w.prevY, w.x - w.prevX) + (draw() - 0.5) * AHEAD
    : draw() * Math.PI * 2;
  const [ox, oy] = [Math.cos(angle), Math.sin(angle)];
  const i = horde.spawnAt(w.x + ox * ring, w.y + oy * ring, kind);
  if (kind !== GOOSE || i < 0) return;
  for (let k = 1, last = i; k <= GOSLINGS; k++) {
    const j = horde.spawnAt(w.x + ox * (ring + k * ROW), w.y + oy * (ring + k * ROW), GOSLING);
    if (j < 0) return;
    horde.head[j] = i;
    horde.ahead[j] = last;
    last = j;
  }
}

/** A train on a line through where he stands, from the left or the right. */
function depart(horde: Horde, w: Wichtel, ring: number, draw: Random) {
  if (horde.count + WAGONS >= MAX) return; // never an engine without its wagons
  const way = draw() < 0.5 ? 1 : -1;
  const x = w.x - way * ring;
  const i = horde.spawnAt(x, w.y, ENGINE, way * STEAM);
  horde.head[i] = i;
  for (let k = 1; k <= WAGONS; k++) {
    const j = horde.spawnAt(x - way * COUPLED * k, w.y, WAGON, way * STEAM);
    horde.head[j] = i;
    horde.ahead[j] = k;
  }
}
