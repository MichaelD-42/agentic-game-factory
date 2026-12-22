// Every night's piece and its boss's march. Each carol varied in them is in the public domain (CREDITS.md).
import * as band from "./bands";
import * as boss from "./bossbands";
import { HERALD, KINDER, MORGEN, MUNTER, NICHOLAS, NOEL, SHCHEDRYK, TREE } from "./carols";
import { ARPEGGIO, CLOCKWORK, MARCH, STROLL, TOLL, WALTZ, type Piece } from "./score";

const list = (chords: string) => chords.split(" ");

/** The woods and the hut: a waltz of its own, with Silent Night in bars 9 to 16 and We Wish You a Merry Christmas in 25 to 32. */
const WOODS: Piece = {
  bpm: 104,
  bar: 6,
  band: band.WOODS,
  second: MORGEN,
  figure: WALTZ,
  chords: list("C Am F G C Am Dm G C C C C G G C C F C F C Dm Am F G C F D G E Am G C"),
  melody: `E5:2 G5:2 C6:2 | B5:1 C6:1 A5:4 | F5:2 A5:2 C6:2 | B5:4 G5:2
    | E5:2 G5:2 C6:2 | E6:3 D6:1 C6:2 | D6:2 A5:2 F5:2 | G5:4 D5:2
    | G5:3 A5:1 G5:2 | E5:4 G5:1 E5:1 | G5:3 A5:1 G5:2 | E5:4 G5:2
    | D6:4 D6:1 C6:1 | B5:4 A5:1 B5:1 | C6:4 C6:1 B5:1 | G5:6
    | A5:4 C6:2 | G5:4 E5:2 | A5:2 C6:2 F6:2 | E6:4 C6:2
    | D6:3 C6:1 A5:2 | C6:3 B5:1 A5:2 | F5:2 A5:2 C6:2 | B5:4 G5:2
    | C6:2 C6:1 D6:1 C6:1 B5:1 | A5:2 A5:1 B5:1 A5:2 | D6:2 D6:1 E6:1 D6:1 C6:1 | B5:2 G5:1 A5:1 G5:2
    | E6:2 E6:1 F6:1 E6:1 D6:1 | C6:2 A5:2 G5:1 G5:1 | A5:2 D6:2 B5:2 | C6:6`,
};

/** The carolers' village: Deck the Halls, then an answer of its own in bars 17 to 24. */
const VILLAGE: Piece = {
  bpm: 126,
  bar: 8,
  band: band.VILLAGE,
  second: HERALD,
  key: 5,
  figure: STROLL,
  chords: list("F F C F F F C F C F F C F F Bb F Dm Gm C F Dm Bb Gm C"),
  melody: `C6:3 Bb5:1 A5:2 G5:2 | F5:2 G5:2 A5:2 F5:2 | G5:1 A5:1 Bb5:1 G5:1 A5:3 G5:1 | F5:2 E5:2 F5:4
    | C6:3 Bb5:1 A5:1 Bb5:1 A5:1 G5:1 | F5:2 G5:2 A5:2 F5:2 | G5:1 A5:1 Bb5:1 G5:1 A5:3 G5:1 | F5:2 E5:2 F5:4
    | G5:3 A5:1 Bb5:2 G5:2 | A5:3 Bb5:1 C6:2 G5:2 | A5:1 B5:1 C6:2 D6:1 E6:1 F6:2 | E6:2 D6:2 C6:4
    | C6:3 Bb5:1 A5:2 G5:2 | F5:2 G5:2 A5:2 F5:2 | D6:1 D6:1 D6:1 D6:1 C6:3 Bb5:1 | A5:2 G5:2 F5:4
    | D6:2 A5:2 F5:2 A5:2 | Bb5:3 A5:1 G5:4 | E6:2 D6:2 C6:2 Bb5:2 | A5:4 C6:4
    | F6:3 E6:1 D6:2 A5:2 | D6:3 C6:1 Bb5:4 | G5:2 A5:2 Bb5:2 D6:2 | C6:4 G5:2 Bb5:2`,
};

/** The enchanted forest: The Holly and the Ivy, then an answer of its own among the old trees in bars 17 to 24. */
const FOREST: Piece = {
  bpm: 108,
  bar: 6,
  band: band.FOREST,
  second: TREE,
  figure: ARPEGGIO,
  chords: list("F C F C Am F G C Am Em F C Am F G C Am Em F C Dm Am E Am"),
  melody: `C5:1 C5:1 C5:2 A5:2 | G5:2 E5:3 C5:1 | C5:1 C5:1 C5:2 A5:2 | G5:4 G5:1 F5:1
    | E5:1 D5:1 C5:2 E5:1 E5:1 | A4:1 A4:1 G4:2 C5:1 D5:1 | E5:1 F5:1 E5:2 D5:2 | C5:4 C5:2
    | C5:1 C5:1 C5:2 A5:2 | G5:2 E5:3 C5:1 | C5:1 C5:1 C5:2 A5:2 | G5:4 G5:1 F5:1
    | E5:1 D5:1 C5:2 E5:2 | A4:1 A4:1 G4:2 C5:1 D5:1 | E5:1 F5:1 E5:2 D5:2 | C5:6
    | E5:4 A5:2 | B5:3 A5:1 G5:2 | A5:2 F5:2 C5:2 | G5:4 E5:2
    | F5:2 A5:2 D6:2 | C6:3 B5:1 A5:2 | G#5:2 A5:2 B5:2 | A5:4 C5:2`,
};

/** The frozen lake: a skating waltz on Greensleeves. */
const LAKE: Piece = {
  bpm: 112,
  bar: 6,
  band: band.LAKE,
  second: NOEL,
  figure: ARPEGGIO,
  chords: list("Am Am G Em Am F E E Am Am G Em F E Am Am C C G Em Am F E E C C G Em F E Am Am"),
  melody: `C6:4 D6:2 | E6:3 F6:1 E6:2 | D6:4 B5:2 | G5:3 A5:1 B5:2
    | C6:4 A5:2 | A5:3 G#5:1 A5:2 | B5:4 G#5:2 | E5:4 A5:2
    | C6:4 D6:2 | E6:3 F6:1 E6:2 | D6:4 B5:2 | G5:3 A5:1 B5:2
    | C6:3 B5:1 A5:2 | G#5:3 F#5:1 G#5:2 | A5:6 | A5:6
    | G6:6 | G6:3 F#6:1 E6:2 | D6:4 B5:2 | G5:3 A5:1 B5:2
    | C6:4 A5:2 | A5:3 G#5:1 A5:2 | B5:4 G#5:2 | E5:6
    | G6:4 E6:2 | G6:2 F#6:2 E6:2 | D6:2 B5:2 D6:2 | B5:2 A5:2 G5:2
    | C6:3 B5:1 A5:2 | G#5:3 F#5:1 G#5:2 | A5:6 | A5:4 A5:2`,
};

/** The Christmas bakery: Good King Wenceslas, then an answer of its own in bars 18 to 24. */
const BAKERY: Piece = {
  bpm: 134,
  bar: 8,
  band: band.BAKERY,
  second: KINDER,
  key: 5,
  figure: STROLL,
  chords: list("F F Bb F F F Bb F F Dm Bb F C F F Bb F Dm Am Bb F Gm C F"),
  melody: `F5:2 F5:2 F5:2 G5:2 | F5:2 F5:2 C5:4 | D5:2 C5:2 D5:2 E5:2 | F5:4 F5:4
    | F5:2 F5:1 A5:1 F5:2 G5:2 | F5:2 F5:2 C5:4 | D5:2 C5:2 D5:2 E5:2 | F5:4 F5:4
    | C6:2 Bb5:2 A5:2 G5:2 | A5:2 G5:2 F5:4 | D5:2 C5:2 D5:2 E5:2 | F5:4 F5:4
    | C5:2 C5:2 D5:2 E5:2 | F5:2 F5:2 G5:4 | C6:2 Bb5:2 A5:2 G5:2 | F5:4 Bb5:4 | F5:8
    | A5:3 Bb5:1 C6:2 A5:2 | C6:3 D6:1 C6:4 | D6:2 C6:2 Bb5:2 D6:2 | C6:2 A5:2 F5:4
    | G5:2 A5:2 Bb5:2 G5:2 | C6:2 Bb5:2 G5:2 E5:2 | F5:4 C5:4`,
};

/** The toy factory: Jingle Bells as a music box, its chorus, its verse and the chorus's end again. */
const FACTORY: Piece = {
  bpm: 138,
  bar: 8,
  band: band.FACTORY,
  second: NICHOLAS,
  key: -5,
  figure: CLOCKWORK,
  chords: list("G G G G C G A D G G G G C G D G G G G C C D D G"),
  melody: `B5:2 B5:2 B5:4 | B5:2 B5:2 B5:4 | B5:2 D6:2 G5:3 A5:1 | B5:8
    | C6:2 C6:2 C6:3 C6:1 | C6:2 B5:2 B5:2 B5:1 B5:1 | B5:2 A5:2 A5:2 B5:2 | A5:4 D6:4
    | B5:2 B5:2 B5:4 | B5:1 D6:1 B5:2 B5:4 | B5:2 D6:2 G5:3 A5:1 | B5:8
    | C6:2 C6:2 C6:3 C6:1 | C6:2 B5:2 B5:2 B5:1 B5:1 | D6:2 D6:2 C6:2 A5:2 | G5:8
    | D5:2 B5:2 A5:2 G5:2 | D5:6 D5:1 D5:1 | D5:2 B5:2 A5:2 G5:2 | E5:8
    | E5:2 C6:2 B5:2 A5:2 | F#5:6 D6:2 | D6:2 D6:2 C6:2 A5:2 | B5:4 G5:4`,
};

/** The Humbug King's castle: We Three Kings, low and slow in its verse, then its refrain. */
const CASTLE: Piece = {
  bpm: 126,
  bar: 6,
  band: band.CASTLE,
  second: SHCHEDRYK,
  key: 5,
  figure: TOLL,
  chords: list("Dm Dm A Dm Dm Dm A Dm F C Dm F C A Dm C F F Bb F F F Bb F F C Bb C F F Bb A"),
  melody: `A5:4 G5:2 | F5:4 D5:2 | E5:2 F5:2 E5:2 | D5:6
    | A5:4 G5:2 | F5:3 G5:1 F5:1 D5:1 | E5:2 F5:2 E5:2 | D5:6
    | F5:4 F5:2 | G5:4 G5:2 | A5:4 A5:2 | C6:2 Bb5:2 A5:2
    | G5:2 A5:2 G5:2 | F5:4 E5:2 | D5:6 | E5:6
    | F5:4 F5:2 | F5:4 C5:2 | F5:4 D5:2 | F5:6
    | F5:4 F5:2 | F5:2 A5:2 C5:2 | F5:4 D5:2 | F5:6
    | F5:4 F5:2 | G5:4 A5:2 | Bb5:4 A5:2 | G5:4 A5:2
    | F5:4 F5:2 | F5:4 C5:2 | F5:4 D5:2 | E5:6`,
};

/** The Christmas market: Kling, Glöckchen, each of its beats twice as long, then an answer of its own in bars 17 to 24. */
const MARKET: Piece = {
  bpm: 132,
  bar: 8,
  band: band.MARKET,
  second: MUNTER,
  key: 5,
  figure: STROLL,
  chords: list("F F C F C C C F G C G C F F C F F Dm Gm C F Bb C F"),
  melody: `C6:4 A5:2 Bb5:2 | C6:1 D6:1 C6:1 D6:1 C6:4 | Bb5:4 G5:2 C6:2 | A5:8
    | G5:2 G5:2 A5:2 F5:2 | A5:4 G5:4 | Bb5:2 Bb5:2 C6:2 G5:2 | Bb5:4 A5:4
    | G5:2 G5:2 A5:2 B5:2 | C6:4 G5:4 | A5:2 D6:2 C6:2 B5:2 | D6:4 C6:4
    | C6:4 A5:2 Bb5:2 | C6:1 D6:1 C6:1 D6:1 C6:4 | Bb5:4 G5:2 C6:2 | A5:8
    | F6:3 E6:1 D6:2 C6:2 | D6:2 A5:2 F5:4 | G5:2 Bb5:2 D6:2 Bb5:2 | C6:4 G5:4
    | A5:1 Bb5:1 C6:2 F6:4 | D6:2 Bb5:2 D6:2 F6:2 | E6:2 D6:2 C6:2 Bb5:2 | A5:4 C6:4`,
};

/** The General's march: God Rest Ye Merry, Gentlemen in bars 1 to 4, varied in 5 to 8, then an answer of its own.
 * Every other boss opens with a variation of those eight bars and answers with his own night's carol, in the minor. */
const GENERAL: Piece = {
  bpm: 152,
  bar: 8,
  band: boss.GENERAL,
  figure: MARCH,
  chords: list("Am F Dm E Am F Dm E Dm C F G Am F Dm E"),
  melody: `A5:2 E6:2 E6:2 D6:2 | C6:2 B5:2 A5:2 G5:2 | A5:2 B5:2 C6:2 D6:2 | E6:6 A5:2
    | A5:1 A5:1 E6:2 E6:1 F6:1 D6:2 | C6:1 D6:1 B5:2 A5:2 G5:2 | A5:2 B5:2 C6:2 D6:2 | E6:6 E6:2
    | F6:2 D6:2 E6:2 F6:2 | G6:2 E6:2 C6:2 D6:2 | C6:2 A5:2 B5:2 C6:2 | D6:4 C6:2 D6:2
    | E6:4 F6:2 E6:2 | C6:2 A5:2 F5:4 | A5:2 D6:2 F6:2 D6:2 | E6:4 G#5:2 B5:2`,
};

/** The Choirmaster's: dotted like a hymn. */
const CHOIRMASTER: Piece = {
  bpm: 138,
  bar: 8,
  band: boss.CHOIRMASTER,
  figure: STROLL,
  chords: list("Am F Dm Am Am F Dm E Am Am Am E E Am Dm E"),
  melody: `A5:2 E6:3 E6:1 D6:2 | C6:3 B5:1 A5:2 G5:2 | A5:3 B5:1 C6:2 D6:2 | E6:4 C6:2 A5:2
    | A5:2 E6:2 C6:1 D6:1 E6:2 | C6:2 B5:1 C6:1 A5:2 G5:2 | A5:2 B5:2 F6:2 D6:2 | E6:8
    | E6:3 D6:1 C6:2 B5:2 | A5:2 B5:2 C6:2 A5:2 | B5:1 C6:1 D6:1 B5:1 C6:3 B5:1 | A5:2 G#5:2 B5:4
    | B5:3 C6:1 D6:2 B5:2 | C6:3 D6:1 E6:2 B5:2 | C6:1 D6:1 E6:2 F6:1 E6:1 D6:2 | E6:4 G#5:2 B5:2`,
};

/** The Grumpy Fir's: he sways in three where the others march in four, and answers with O Christmas Tree. */
const FIR: Piece = {
  bpm: 140,
  bar: 6,
  band: boss.FIR,
  figure: TOLL,
  chords: list("Am F Dm E Am F Dm E Am Am E Am F Dm E Am"),
  melody: `A5:2 E6:2 E6:1 D6:1 | C6:2 B5:1 A5:1 G5:2 | A5:2 B5:1 C6:1 D6:2 | E6:4 A5:2
    | A5:1 B5:1 C6:2 D6:1 E6:1 | C6:2 B5:2 G5:2 | A5:1 B5:1 C6:2 D6:2 | E6:6
    | A5:1.5 A5:0.5 A5:2 B5:2 | C6:1.5 C6:0.5 C6:3 C6:1 | B5:1 C6:1 D6:2 G#5:2 | B5:2 A5:2 E5:2
    | E6:1 C6:1 F6:3 E6:1 | E6:1 D6:1 D6:3 D6:1 | D6:1 B5:1 E6:3 D6:1 | D6:1 C6:1 C6:2 E5:2`,
};

/** The Frost Grump's: the same steps at half the pace. */
const FROST: Piece = {
  bpm: 116,
  bar: 8,
  band: boss.FROST,
  figure: TOLL,
  chords: list("Am Am G Dm Am F G E Am Dm G Am E E Am E"),
  melody: `A5:4 E6:4 | E6:4 D6:2 C6:2 | B5:4 A5:2 G5:2 | A5:2 B5:2 C6:2 D6:2
    | E6:6 A5:2 | C6:4 B5:2 A5:2 | D6:4 C6:2 B5:2 | E6:8
    | C6:4 D6:2 E6:2 | F6:2 E6:2 D6:4 | B5:4 G5:2 A5:2 | B5:2 C6:2 A5:4
    | A5:2 G#5:2 A5:2 B5:2 | G#5:4 E5:4 | C6:2 B5:2 A5:2 G#5:2 | B5:4 G#5:4`,
};

/** The Grumpy Carousel's: a waltz that goes round too fast, and O du lieber Augustin in the minor for an answer. */
const CAROUSEL: Piece = {
  bpm: 172,
  bar: 6,
  band: boss.CAROUSEL,
  figure: WALTZ,
  chords: list("Am F Dm E Am F Dm E Am Am E Am Am Am E Am"),
  melody: `A5:1 C6:1 E6:2 E6:1 D6:1 | C6:1 D6:1 C6:1 B5:1 A5:1 G5:1 | A5:2 B5:1 C6:1 D6:1 C6:1 | E6:3 D6:1 B5:2
    | A5:1 C6:1 E6:1 F6:1 E6:1 D6:1 | C6:2 B5:1 A5:1 G5:2 | A5:1 B5:1 C6:1 D6:1 F6:1 D6:1 | E6:4 E6:2
    | E6:3 F6:1 E6:1 D6:1 | C6:2 A5:2 A5:2 | B5:2 E5:2 E5:2 | C6:2 A5:2 A5:2
    | E6:3 F6:1 E6:1 D6:1 | C6:2 A5:2 A5:2 | B5:2 E5:2 G#5:2 | A5:4 E5:2`,
};

/** The Grumpy Baker's: he stamps on every other beat. */
const BAKER: Piece = {
  bpm: 144,
  bar: 8,
  band: boss.BAKER,
  figure: MARCH,
  chords: list("Am F Dm E Am F Dm E Am Am Dm Am Am Am Dm E"),
  melody: `A5:2 E6:1 E6:1 E6:2 D6:2 | C6:1 C6:1 B5:2 A5:2 G5:2 | A5:2 B5:1 B5:1 C6:2 D6:2 | E6:4 A5:4
    | A5:1 B5:1 C6:1 D6:1 E6:2 D6:2 | C6:2 B5:2 A5:1 A5:1 G5:2 | A5:2 B5:2 C6:1 C6:1 D6:2 | E6:6 E6:2
    | A5:2 A5:2 A5:2 B5:2 | A5:2 A5:2 E5:4 | F5:2 E5:2 F5:2 G#5:2 | A5:4 A5:4
    | E6:2 D6:2 C6:2 B5:2 | C6:2 B5:2 A5:4 | F5:2 E5:2 F5:2 G#5:2 | B5:4 E5:4`,
};

/** The Clockwork Colonel's: the fastest, every step ticked twice. */
const COLONEL: Piece = {
  bpm: 168,
  bar: 8,
  band: boss.COLONEL,
  figure: MARCH,
  chords: list("Am F Dm E Am F Dm E Am F Am Am Dm Am E E"),
  melody: `A5:1 A5:1 E6:2 E6:1 E6:1 D6:2 | C6:1 C6:1 B5:2 A5:1 A5:1 G5:2 | A5:1 A5:1 B5:2 C6:1 C6:1 D6:2 | E6:2 E6:2 E6:4
    | A5:1 C6:1 E6:1 C6:1 E6:2 D6:2 | C6:1 A5:1 B5:1 C6:1 A5:2 G5:2 | A5:1 B5:1 C6:1 B5:1 C6:2 D6:2 | E6:2 B5:2 E6:4
    | C6:2 C6:2 C6:4 | C6:2 C6:2 C6:4 | C6:2 E6:2 A5:3 B5:1 | C6:8
    | D6:2 D6:2 D6:3 D6:1 | D6:2 C6:2 C6:2 C6:1 C6:1 | C6:2 B5:2 B5:2 C6:2 | B5:4 E6:4`,
};

/** The Humbug King's: the darkest, a fifth below the General's. */
const KING: Piece = {
  bpm: 146,
  bar: 8,
  band: boss.KING,
  key: 5,
  figure: MARCH,
  chords: list("Dm Bb Gm A Dm Bb Gm A Dm A Bb A F F Gm A"),
  melody: `D5:2 A5:2 A5:2 G5:2 | F5:2 E5:2 D5:2 C5:2 | D5:2 E5:2 F5:2 G5:2 | A5:6 D5:2
    | D5:1 D5:1 A5:2 A5:1 Bb5:1 G5:2 | F5:1 G5:1 E5:2 D5:2 C5:2 | D5:2 E5:2 F5:2 G5:2 | A5:6 C#6:2
    | A5:3 G5:1 F5:2 D5:2 | E5:2 F5:2 E5:2 C#5:2 | A5:3 G5:1 F5:2 D5:2 | E5:2 F5:2 E5:4
    | F5:2 F5:2 A5:2 A5:2 | C6:2 C6:2 F6:1 E6:1 D6:1 C6:1 | Bb5:2 A5:2 G5:2 F5:2 | E5:4 C#5:2 E5:2`,
};

/** Each night's music, 0 for night 1. */
export const TUNES: readonly { night: Piece; boss: Piece }[] = [
  { night: WOODS, boss: GENERAL },
  { night: VILLAGE, boss: CHOIRMASTER },
  { night: FOREST, boss: FIR },
  { night: LAKE, boss: FROST },
  { night: MARKET, boss: CAROUSEL },
  { night: BAKERY, boss: BAKER },
  { night: FACTORY, boss: COLONEL },
  { night: CASTLE, boss: KING },
];

/** The hut's: the woods' tunes with the few players by the fire. */
export const HOME: Piece = { ...WOODS, band: band.HOME };
