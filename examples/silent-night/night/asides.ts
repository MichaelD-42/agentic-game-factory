import { Cracks } from "./cracks";
import { Sauna } from "./sauna";
import { Sled } from "./sled";
import { Treasure } from "./treasure";

/** What waits beside the night's way: its sauna, its sled, its hidden ornament and snowman's part and, on the lake, its thin ice. */
export type Asides = { sauna: Sauna; sled: Sled; treasure: Treasure; part: Treasure; cracks: Cracks };

export const asides = (seed: number): Asides => ({
  sauna: new Sauna(),
  sled: new Sled(),
  treasure: new Treasure(seed ^ 0x7e5e, 30), // s: the first steps have enough to teach
  part: new Treasure(seed ^ 0x51de, 50),
  cracks: new Cracks(),
});

/** One step of each. */
export function stepAsides(
  n: Asides &
    Parameters<Sauna["step"]>[0] &
    Parameters<Sled["step"]>[0] &
    Parameters<Cracks["step"]>[0] & { clock: number; ring: number },
  dt: number,
) {
  n.treasure.step(n.wichtel, n.clock, n.ring);
  n.part.step(n.wichtel, n.clock, n.ring);
  n.sled.step(n, dt);
  n.sauna.step(n, dt);
  n.cracks.step(n, dt);
}
