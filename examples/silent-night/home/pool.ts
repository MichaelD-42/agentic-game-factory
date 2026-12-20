import { UPGRADES } from "../night/gifts";
import { ELVES } from "./elves";
import { WORKSHOP, type Perks } from "./perks";

/** What a night's level-ups may offer: an elf's gift once `nights` won have freed her, a Workshop skill once bought in the hut. */
export function offered(perks: Perks, nights: number) {
  return UPGRADES.filter(
    (u) =>
      !ELVES.slice(nights).some((elf) => elf.gift === u) && !WORKSHOP.some((k) => k === u && perks[k] === 0),
  );
}
