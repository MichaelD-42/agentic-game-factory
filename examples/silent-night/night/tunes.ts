// Every night's piece, with its boss's march beside it. Each carol varied in them is in the public domain (CREDITS.md).
import * as band from "./bands";
import * as far from "./farbands";
import { FLOECKCHEN, HERALD, KINDER, MORGEN, MUNTER, NICHOLAS, NOEL, SHCHEDRYK, TREE } from "./carols";
import * as boss from "./marches";
import { ARPEGGIO, CLOCKWORK, STROLL, TOLL, WALTZ, type Piece } from "./score";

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

/** The snowy mountain: Leise rieselt der Schnee, twice, then an answer of its own that swings downhill in bars 17 to 24. */
const MOUNTAIN: Piece = {
  bpm: 116,
  bar: 6,
  band: far.MOUNTAIN,
  second: FLOECKCHEN,
  key: 5,
  figure: ARPEGGIO,
  chords: list("F F Bb F C F C F F F Bb F C F C F Dm Bb F C Dm Bb Gm C"),
  melody: `A5:2 A5:1 G5:1 A5:1 G5:1 | F5:6 | F5:2 D5:1 F5:1 E5:1 D5:1 | C5:6
    | G5:1 F#5:1 G5:1 Bb5:1 A5:1 G5:1 | F5:6 | G5:1.5 D5:0.5 D5:1 E5:1 D5:1 E5:1 | F5:6
    | A5:2 A5:1 G5:1 A5:1 G5:1 | F5:3 C6:3 | F5:2 D5:1 F5:1 E5:1 D5:1 | C5:3 F5:3
    | G5:1 F#5:1 G5:1 Bb5:1 A5:1 G5:1 | F5:3 A5:3 | G5:1.5 D5:0.5 D5:1 E5:1 D5:1 E5:1 | F5:6
    | D6:3 C6:1 A5:2 | Bb5:2 A5:1 G5:1 F5:2 | A5:3 C6:3 | G5:4 C6:2
    | D6:3 E6:1 F6:2 | D6:2 Bb5:2 F5:2 | G5:1 A5:1 Bb5:2 D6:2 | C6:6`,
};

/** The toy factory: Jingle Bells as a music box, its chorus, its verse and the chorus's end again. */
const FACTORY: Piece = {
  bpm: 138,
  bar: 8,
  band: far.FACTORY,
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
  band: far.CASTLE,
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

/** Each night's music, 0 for night 1. */
export const TUNES: readonly { night: Piece; boss: Piece }[] = [
  { night: WOODS, boss: boss.GENERAL },
  { night: VILLAGE, boss: boss.CHOIRMASTER },
  { night: FOREST, boss: boss.FIR },
  { night: LAKE, boss: boss.FROST },
  { night: MARKET, boss: boss.CAROUSEL },
  { night: BAKERY, boss: boss.BAKER },
  { night: MOUNTAIN, boss: boss.YETI },
  { night: FACTORY, boss: boss.COLONEL },
  { night: CASTLE, boss: boss.KING },
];

/** The hut's: the woods' tunes with the few players by the fire. */
export const HOME: Piece = { ...WOODS, band: band.HOME };
