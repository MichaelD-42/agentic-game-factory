// Each boss's march, as `tunes.ts` has each night's piece. Each carol varied in them is in the public domain (CREDITS.md).
import * as boss from "./bossbands";
import { MARCH, STROLL, TOLL, WALTZ, type Piece } from "./score";

const list = (chords: string) => chords.split(" ");

/** The General's march: God Rest Ye Merry, Gentlemen in bars 1 to 4, varied in 5 to 8, then an answer of its own.
 * Every other boss opens with a variation of those eight bars and answers with his own night's carol, in the minor. */
export const GENERAL: Piece = {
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
export const CHOIRMASTER: Piece = {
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
export const FIR: Piece = {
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
export const FROST: Piece = {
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
export const CAROUSEL: Piece = {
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
export const BAKER: Piece = {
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

/** The Grumpy Yeti's: he stomps down in sixes, and answers with Leise rieselt der Schnee in the minor. */
export const YETI: Piece = {
  bpm: 144,
  bar: 6,
  band: boss.YETI,
  figure: TOLL,
  chords: list("Am F Dm E Am F Dm E Am Am F E E Am E Am"),
  melody: `A5:3 E6:3 | C6:2 B5:1 A5:2 G5:1 | A5:2 B5:1 C6:2 D6:1 | E6:6
    | A5:1 A5:1 E6:1 E6:2 D6:1 | C6:2 B5:1 A5:2 G5:1 | A5:1 B5:1 C6:1 D6:1 E6:1 F6:1 | E6:4 E6:2
    | C6:2 C6:1 B5:1 C6:1 B5:1 | A5:6 | A5:2 F5:1 A5:1 G5:1 F5:1 | E5:4 E5:2
    | B5:1 A#5:1 B5:1 D6:1 C6:1 B5:1 | A5:6 | B5:1.5 F5:0.5 F5:1 G#5:1 F5:1 G#5:1 | A5:3 E5:3`,
};

/** The Clockwork Colonel's: the fastest, every step ticked twice. */
export const COLONEL: Piece = {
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
export const KING: Piece = {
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
