import { t } from "../lang";
import Phaser from "phaser";
import { DEAF, endCard } from "./sleepy";

/** Over the paused night: the night's boss smiles, the night is won and an elf is freed; a new key or a tap opens the hut. */
export class WonScene extends Phaser.Scene {
  constructor() {
    super("won");
  }

  /** `freed`: the elf this win frees, if one is left; `boss`: what the end screens call the boss; `tonight`: the crumbs the night kept, for the hut. */
  create({ freed, boss, tonight }: { freed?: string; boss: string; tonight: number }) {
    endCard(
      this,
      0.4, // light enough to see who is free
      [
        ["Silent night!", "#fde68a"],
        [
          freed ? t("Four gifts, and Elf {0} is free!", freed) : t("Four gifts, and the {0} smiles.", boss),
          "#eef4f8",
        ],
        ["A key or a tap: home", "#a9bcd6"],
      ],
      DEAF,
      { tonight },
    );
  }
}
