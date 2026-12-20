import { t } from "../lang";
import { ground } from "../night/grounds";
import Phaser from "phaser";
import { DEAF, STYLE, endCard } from "../night/sleepy";
import { MAX_VIEW } from "../view";

// The licences and sources are in CREDITS.md; the build writes the full licence texts to licenses.md.
const MADE_WITH = [
  "Carols varied in the music:",
  "Silent Night, by Franz Xaver Gruber",
  "We Wish You a Merry Christmas, traditional",
  "God Rest Ye Merry, Gentlemen, and Greensleeves, traditional",
  "Deck the Halls, traditional Welsh",
  "Jingle Bells, by James Lord Pierpont",
  "We Three Kings, by John Henry Hopkins Jr.",
  "",
  "Instruments: Versilian Community Sample Library, CC0",
  "Played by smplr, by danigb, MIT",
  "",
  "Engine: Phaser, by Phaser Studio, MIT",
  "Font: Press Start 2P, SIL Open Font License",
];

/** Who made what the game is made with; a key or a tap goes back to the hut. */
export class CreditsScene extends Phaser.Scene {
  link!: Phaser.GameObjects.Text; // read by tests

  constructor() {
    super("credits");
  }

  create() {
    this.add.tileSprite(0, 0, MAX_VIEW, MAX_VIEW, ground(this)).setOrigin(0);
    const { text } = endCard(
      this,
      0.85,
      [
        ["Credits", "#fde68a"],
        ["A key or a tap: back", "#6d84a8"],
        [MADE_WITH.map((line) => t(line)).join("\n"), "#eef4f8"],
      ],
      DEAF,
      {}, // back to the hut, with no night to count
    );
    const list = text.list[2] as Phaser.GameObjects.Text;
    list.setAlign("center").setLineSpacing(4);
    this.link = this.add
      .text(0, list.y + list.height + 4, t("Full licence texts"), {
        ...STYLE,
        color: "#fde68a",
        padding: { x: 16, y: 8 }, // room for a thumb
      })
      .setOrigin(0.5, 0)
      .setInteractive({ useHandCursor: true });
    text.add(this.link);
    this.link.on(
      "pointerdown",
      (_pointer: unknown, _x: number, _y: number, event: { stopPropagation(): void }) => {
        event.stopPropagation(); // or the tap also goes back
        open("../../licenses.md", "_blank", "noopener");
      },
    );
  }
}
