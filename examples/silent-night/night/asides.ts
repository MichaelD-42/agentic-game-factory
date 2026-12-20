import { Sauna } from "./sauna";
import { Treasure } from "./treasure";

/** What waits beside the night's way: its sauna and its hidden ornament. */
export type Asides = { sauna: Sauna; treasure: Treasure };

export const asides = (seed: number): Asides => ({ sauna: new Sauna(), treasure: new Treasure(seed) });

/** One step of both. */
export function stepAsides(
  n: Asides & Parameters<Sauna["step"]>[0] & { clock: number; ring: number },
  dt: number,
) {
  n.treasure.step(n.wichtel, n.clock, n.ring);
  n.sauna.step(n, dt);
}
