import { t } from "../lang";
import { ground } from "../night/grounds";
import Phaser from "phaser";
import { DEAF, STYLE, endCard } from "../night/sleepy";
import { reachOut } from "../night/toggles";
import { MAX_VIEW } from "../view";

// The licences and sources are in CREDITS.md; the build writes the full licence texts to licenses.md.
const MADE_WITH = [
  "© 2026 Michael Dold, MIT licence. Co-authored by Claude",
  "",
  "Carols varied in the music: Silent Night (Franz Xaver Gruber), Jingle Bells (James Lord Pierpont), We Three Kings (John Henry Hopkins Jr.), Hark! The Herald Angels Sing (Felix Mendelssohn), Ihr Kinderlein, kommet (Johann Abraham Peter Schulz), Morgen, Kinder, wird's was geben (Carl Gottlieb Hering), Shchedryk (Mykola Leontovych)",
  "Traditional: We Wish You a Merry Christmas, Jolly Old Saint Nicholas, God Rest Ye Merry, Gentlemen, Greensleeves, Good King Wenceslas, Deck the Halls, O Christmas Tree, The First Noel, The Holly and the Ivy, Kling, Glöckchen, Lasst uns froh und munter sein, Leise rieselt der Schnee, Schneeflöckchen, Weißröckchen, O du lieber Augustin",
  "",
  "Instruments: VSCO 2 CE and VCSL, by Versilian Studios, CC0",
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
    const low = this.scale.height < 300; // no blank line, tighter lines and no gap there, or the link falls off
    const { text } = endCard(
      this,
      0.85,
      [
        ["Credits", "#fde68a"],
        ["A key or a tap: back", "#6d84a8"],
        [
          MADE_WITH.filter((line) => line || !low)
            .map((line) => t(line))
            .join("\n"),
          "#eef4f8",
        ],
      ],
      DEAF,
      {}, // back to the hut, with no night to count
    );
    const list = text.list[2] as Phaser.GameObjects.Text;
    list
      .setAlign("center")
      .setLineSpacing(low ? 1 : 3)
      .setWordWrapWidth(this.scale.width - 8);
    this.link = this.add
      .text(0, list.y + list.height + (low ? 0 : 4), t("Full licence texts"), {
        ...STYLE,
        color: "#fde68a",
        padding: { x: 16, y: 8 },
      })
      .setOrigin(0.5, 0);
    text.add(reachOut(this.link));
    this.link.on(
      "pointerdown",
      (_pointer: unknown, _x: number, _y: number, event: { stopPropagation(): void }) => {
        event.stopPropagation(); // or the tap also goes back
        open("../../licenses.md", "_blank", "noopener");
      },
    );
  }
}
