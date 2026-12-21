import { soldiers, spawnGap } from "./frost";
import { enlist } from "./own";
import type { Place } from "./places";
import type { Random } from "./random";
import { LATE, WAVES, humbug, tide, wave } from "./waves";

/** The part of a night that sends grumps; `Night` fits it, without spawn.ts importing night.ts back. */
type Spawning = Parameters<Place["march"]>[0] & {
  place: Place;
  clock: number;
  spawnIn: number;
  marchIn: number;
  waves: number;
  draw: Random;
};

/** New Humbugs and nutcracker rows as the spawn table's row for this minute says. */
export function spawn(n: Spawning, dt: number) {
  const { horde, wichtel: w } = n;
  const row = WAVES[(n.wave = wave(n.clock))];
  horde.tough = row.tough;
  horde.late = n.wave < LATE ? 100 : n.place.late;
  const rate = tide(n.clock);
  n.spawnIn -= dt * rate;
  if (n.spawnIn <= 0) {
    const i = humbug(horde, w, n.ring, n.rand, n.wave);
    if (i >= 0 && n.place.icy > 0) horde.royal[i] = n.rand() < n.place.icy ? 1 : 0; // only the castle's draw, so other nights replay
    if (i >= 0) enlist(horde, i, n.place, n.wave, n.draw);
    n.spawnIn += spawnGap(n, row.gap);
  }
  if (row.march === 0 || rate < 1) return; // no row marches in a breather
  n.marchIn -= dt * rate;
  if (n.marchIn > 0) return;
  n.place.march(n, soldiers(n, row.soldiers));
  n.marchIn += row.march;
}
