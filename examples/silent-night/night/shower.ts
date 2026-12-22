import { offBelts, type Chimney } from "./chimneys";
import { ARC, type Crumbs } from "./cookies";
import type { Place } from "./places";
import type { Random } from "./random";
import type { Wichtel } from "./walk";

/** The part of a night a delivery reads and changes; `Night` fits it, without this file importing night.ts back. */
type Delivering = {
  cheer: number;
  chimney: Chimney;
  wichtel: Wichtel;
  clock: number;
  ring: number;
  rand: Random;
  place: Place;
  dropped: Crumbs;
  pull: number;
};

export const SHOWER = 12; // crumbs a delivery scatters around the hut; set from the balance sim
export const CHEER = 1; // s after a delivery before a full joy bar opens the cards, so the shower is seen
export const SCATTER = 1.5; // the shower lands out to this times his pull (72 px before the magnet), half of it beyond, so it lies there to be seen

/** Steps the chimney; a delivery showers crumbs around the hut. */
export function deliver(n: Delivering, dt: number) {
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
