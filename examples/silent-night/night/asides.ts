import { Sauna } from "./sauna";
import { Sled } from "./sled";
import { Treasure } from "./treasure";

/** What waits beside the night's way: its sauna, its sled and its hidden ornament. */
export type Asides = { sauna: Sauna; sled: Sled; treasure: Treasure };

export const asides = (seed: number): Asides => ({
  sauna: new Sauna(),
  sled: new Sled(),
  treasure: new Treasure(seed),
});

/** One step of each. */
export function stepAsides(
  n: Asides & Parameters<Sauna["step"]>[0] & Parameters<Sled["step"]>[0] & { clock: number; ring: number },
  dt: number,
) {
  n.treasure.step(n.wichtel, n.clock, n.ring);
  n.sled.step(n, dt);
  n.sauna.step(n, dt);
}
