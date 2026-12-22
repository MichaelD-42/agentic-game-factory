import { music } from "../night/music";
import { NIGHTS, type Ground } from "./nights";

/** The carol each place's music is made from, by its own name. */
const CAROLS: Record<Ground, string> = {
  woods: "Silent Night",
  village: "Deck the Halls",
  forest: "The Holly and the Ivy",
  lake: "Greensleeves",
  market: "Kling, Glöckchen",
  bakery: "Good King Wenceslas",
  mountain: "Leise rieselt der Schnee",
  factory: "Jingle Bells",
  castle: "We Three Kings",
};

/** The hut's music box: each turn plays the next carol of the nights won, and after the last the hut's own again. */
export class MusicBox {
  playing = -1; // which night's, -1 the hut's own; read by tests
  private readonly won: number;

  constructor(won: number) {
    this.won = won;
  }

  /** Returns the name of what plays now, or undefined for the hut's own. */
  turn() {
    do this.playing++;
    while (this.playing < NIGHTS.length && (this.won & (1 << this.playing)) === 0);
    if (this.playing >= NIGHTS.length) {
      this.playing = -1;
      music("home");
      return undefined;
    }
    music("box", 0, false, this.playing);
    return CAROLS[NIGHTS[this.playing].place];
  }
}
