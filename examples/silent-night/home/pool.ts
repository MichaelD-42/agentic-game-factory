import { UPGRADES } from "../night/gifts";
import { ELVES } from "./elves";
import { WORKSHOP, type Perks } from "./perks";

/** What a night's level-ups may offer: the gifts of the first `elves` elves, who are free, a Workshop skill once bought in the hut. */
export function offered(perks: Perks, elves: number) {
  return UPGRADES.filter(
    (u) =>
      !ELVES.slice(elves).some((elf) => elf.gift === u) && !WORKSHOP.some((k) => k === u && perks[k] === 0),
  );
}
