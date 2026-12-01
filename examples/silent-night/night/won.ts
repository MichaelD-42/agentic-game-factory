import Phaser from "phaser";
import { DEAF, endCard } from "./sleepy";

/** Over the paused night: the General smiles, the night is won; a new key or a tap opens the hut. */
export class WonScene extends Phaser.Scene {
  constructor() {
    super("won");
  }

  create() {
    endCard(
      this,
      0.6,
      [
        ["Silent night!", "#fde68a"],
        ["Four gifts, and the General smiles.", "#eef4f8"],
        ["A key or a tap: home", "#6d84a8"],
      ],
      DEAF,
      "home",
    );
  }
}
