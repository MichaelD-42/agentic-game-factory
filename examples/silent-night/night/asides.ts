import { Cracks } from "./cracks";
import { Sauna } from "./sauna";
import { Romp } from "./romp";
import { Sled } from "./sled";
import { Treasure } from "./treasure";

/** What waits beside the night's way: its sauna, its sled and other toys, its hidden ornament and snowman's part and, on the lake, its thin ice. */
export type Asides = {
  sauna: Sauna;
  sled: Sled;
  romp: Romp;
  treasure: Treasure;
  part: Treasure;
  cracks: Cracks;
};

export const asides = (seed: number): Asides => ({
  sauna: new Sauna(),
  sled: new Sled(),
  romp: new Romp(seed ^ 0x70f5),
  treasure: new Treasure(seed ^ 0x7e5e, 30), // s: the first steps have enough to teach
  part: new Treasure(seed ^ 0x51de, 50),
  cracks: new Cracks(),
});

/** One step of each. */
export function stepAsides(
  n: Asides &
    Parameters<Sauna["step"]>[0] &
    Parameters<Sled["step"]>[0] &
    Parameters<Romp["step"]>[0] &
    Parameters<Cracks["step"]>[0] & { clock: number; ring: number },
  dt: number,
) {
  n.treasure.step(n.wichtel, n.clock, n.ring);
  n.part.step(n.wichtel, n.clock, n.ring);
  n.sled.step(n, dt);
  n.romp.step(n, dt);
  if (n.sled.riding === 0 && !n.romp.flies) n.sauna.step(n, dt); // whizzing by he does not stop to bathe
  n.cracks.step(n, dt);
}
