// The second tune of each night, taking turns with the one in `tunes.ts`; all in the public domain (CREDITS.md).
import type { Tune } from "./score";

const list = (chords: string) => chords.split(" ");

/** The woods: Morgen, Kinder, wird's was geben, its two beats a bar made long and short, as a waltz. */
export const MORGEN: Tune = {
  chords: list("C F Dm C C C Dm G C F Dm C C C Dm G F Dm G C Am F G C"),
  melody: `C5:4 G4:2 | A4:4 G4:2 | A4:2 C5:1 B4:2 D5:1 | C5:4 G4:2
    | E5:4 E5:1 F5:1 | G5:4 E5:2 | F5:4 E5:2 | D5:6
    | C5:4 G4:2 | A4:4 G4:2 | A4:2 C5:1 B4:2 D5:1 | C5:4 G4:2
    | E5:4 E5:1 F5:1 | G5:4 E5:2 | F5:4 E5:2 | D5:6
    | F5:4 F5:2 | A5:4 A5:2 | D5:4 D5:2 | G5:6
    | C5:4 C5:2 | F5:4 F5:2 | E5:2 D5:1 C5:2 B4:1 | C5:6`,
};

/** The enchanted forest: O Christmas Tree. */
export const TREE: Tune = {
  chords: list("C C G C C C G C Am Dm G C C C G C"),
  melody: `C5:1.5 C5:0.5 C5:2 D5:2 | E5:1.5 E5:0.5 E5:3 E5:1 | D5:1 E5:1 F5:2 B4:2 | D5:2 C5:2 G4:2
    | C5:1.5 C5:0.5 C5:2 D5:2 | E5:1.5 E5:0.5 E5:3 E5:1 | D5:1 E5:1 F5:2 B4:2 | D5:2 C5:2 G5:2
    | G5:1 E5:1 A5:3 G5:1 | G5:1 F5:1 F5:3 F5:1 | F5:1 D5:1 G5:3 F5:1 | F5:1 E5:1 E5:2 G4:2
    | C5:1.5 C5:0.5 C5:2 D5:2 | E5:1.5 E5:0.5 E5:3 E5:1 | D5:1 E5:1 F5:2 B4:2 | D5:2 C5:4`,
};

/** The village: Hark! The Herald Angels Sing. */
export const HERALD: Tune = {
  chords: list("F F F F F Dm C C F Dm F F Bb Gm C F Bb Gm C F"),
  melody: `C5:2 F5:2 F5:3 E5:1 | F5:2 A5:2 A5:2 G5:2 | C6:2 C6:2 C6:3 Bb5:1 | A5:2 G5:2 A5:4
    | C5:2 F5:2 F5:3 E5:1 | F5:2 A5:2 A5:2 G5:2 | C6:2 G5:2 G5:3 E5:1 | E5:2 D5:2 C5:4
    | C6:2 C6:2 C6:2 F5:2 | Bb5:2 A5:2 A5:2 G5:2 | C6:2 C6:2 C6:2 F5:2 | Bb5:2 A5:2 A5:2 G5:2
    | D6:2 D6:2 D6:2 C6:2 | Bb5:2 A5:2 Bb5:4 | G5:2 A5:1 Bb5:1 C6:3 F5:1 | F5:2 G5:2 A5:4
    | D6:3 D6:1 D6:2 C6:2 | Bb5:2 A5:2 Bb5:4 | G5:2 A5:1 Bb5:1 C6:3 F5:1 | F5:2 G5:2 F5:4`,
};

/** The lake: The First Noel. */
export const NOEL: Tune = {
  chords: list("C Em F C Am G C C C Em F C Am G C C C C F C Am G C C"),
  melody: `C5:3 D5:1 E5:1 F5:1 | G5:4 A5:1 B5:1 | C6:2 B5:2 A5:2 | G5:4 A5:1 B5:1
    | C6:2 B5:2 A5:2 | G5:2 A5:2 B5:2 | C6:2 G5:2 F5:2 | E5:4 E5:1 D5:1
    | C5:3 D5:1 E5:1 F5:1 | G5:4 A5:1 B5:1 | C6:2 B5:2 A5:2 | G5:4 A5:1 B5:1
    | C6:2 B5:2 A5:2 | G5:2 A5:2 B5:2 | C6:2 G5:2 F5:2 | E5:4 E5:1 D5:1
    | C5:3 D5:1 E5:1 F5:1 | G5:4 C6:1 B5:1 | A5:4 A5:2 | G5:6
    | C6:2 B5:2 A5:2 | G5:2 A5:2 B5:2 | C6:2 G5:2 F5:2 | E5:6`,
};

/** The factory: Jolly Old Saint Nicholas. */
export const NICHOLAS: Tune = {
  chords: list("G D Em G C G D D G D Em G C G D G"),
  melody: `B5:2 B5:2 B5:2 B5:2 | A5:2 A5:2 A5:4 | G5:2 G5:2 G5:2 G5:2 | B5:8
    | E5:2 E5:2 E5:2 E5:2 | D5:2 D5:2 G5:4 | A5:2 G5:2 A5:2 B5:2 | A5:8
    | B5:2 B5:2 B5:2 B5:2 | A5:2 A5:2 A5:4 | G5:2 G5:2 G5:2 G5:2 | B5:8
    | E5:2 E5:2 E5:2 E5:2 | D5:2 D5:2 G5:4 | A5:2 G5:2 A5:2 B5:2 | G5:8`,
};

/** The castle: Shchedryk, the bells' four notes, then an answer of its own in bars 9 to 16. */
export const SHCHEDRYK: Tune = {
  chords: list("Dm F Bb Gm Dm F Dm Dm Bb Gm Gm A Dm Bb Gm A Dm F Bb Gm Dm F A Dm"),
  melody: `F5:2 E5:1 F5:1 D5:2 | F5:2 E5:1 F5:1 D5:2 | F5:2 E5:1 F5:1 D5:2 | F5:2 E5:1 F5:1 D5:2
    | A5:2 G5:1 A5:1 F5:2 | A5:2 G5:1 A5:1 F5:2 | A5:2 G5:1 A5:1 F5:2 | A5:2 G5:1 A5:1 F5:2
    | D6:1 D6:1 D6:1 C6:1 Bb5:1 A5:1 | Bb5:1 Bb5:1 Bb5:1 A5:1 G5:1 F5:1 | G5:1 G5:1 G5:1 F5:1 E5:1 D5:1 | E5:2 C#5:2 A4:2
    | D5:2 A5:1 A5:1 G5:2 | F5:2 D6:1 D6:1 C6:2 | Bb5:2 A5:1 Bb5:1 G5:2 | A5:6
    | F5:2 E5:1 F5:1 D5:2 | F5:2 E5:1 F5:1 D5:2 | F5:2 E5:1 F5:1 D5:2 | F5:2 E5:1 F5:1 D5:2
    | A5:2 G5:1 A5:1 F5:2 | A5:2 G5:1 A5:1 F5:2 | A5:2 G5:1 E5:1 C#5:2 | D5:6`,
};

/** The bakery: Ihr Kinderlein, kommet. */
export const KINDER: Tune = {
  chords: list("F F C F F F C F C C F Bb F F C F"),
  melody: `C6:4 A5:2 C6:2 | C6:4 A5:2 C6:2 | Bb5:4 G5:2 Bb5:2 | A5:6 C6:2
    | C6:4 A5:2 C6:2 | C6:4 A5:2 C6:2 | Bb5:4 G5:2 Bb5:2 | A5:6 A5:2
    | G5:4 G5:2 G5:2 | Bb5:4 Bb5:2 Bb5:2 | A5:4 A5:2 A5:2 | D6:6 D6:2
    | C6:4 C6:2 C6:2 | F6:4 C6:2 A5:2 | Bb5:4 G5:2 E5:2 | F5:6 C6:2`,
};

/** The Christmas market: Lasst uns froh und munter sein, its first line sung twice and its last once more. */
export const MUNTER: Tune = {
  chords: list("F F Gm C F F Gm C F F F F F F F F"),
  melody: `C6:2 C6:2 C6:1 D6:1 C6:1 Bb5:1 | A5:2 A5:2 A5:4 | Bb5:2 Bb5:2 Bb5:1 C6:1 Bb5:1 A5:1 | G5:2 G5:2 G5:4
    | C6:2 C6:2 C6:1 D6:1 C6:1 Bb5:1 | A5:2 A5:2 A5:4 | Bb5:2 Bb5:2 Bb5:1 C6:1 Bb5:1 A5:1 | G5:2 G5:2 G5:4
    | F5:2 G5:2 A5:2 Bb5:2 | C6:1 D6:1 C6:1 D6:1 C6:4 | F6:2 C6:2 C6:1 D6:1 C6:1 Bb5:1 | A5:2 G5:2 C6:4
    | F6:2 C6:2 C6:1 D6:1 C6:1 Bb5:1 | A5:2 G5:2 C6:4 | F6:2 C6:2 C6:1 D6:1 C6:1 Bb5:1 | A5:2 G5:2 F5:4`,
};

/** The snowy mountain: Schneeflöckchen, Weißröckchen, sung twice, then an answer of its own in bars 17 to 24. */
export const FLOECKCHEN: Tune = {
  chords: list("F C C F F Bb C F F C C F F Bb C F Dm Am Bb F Gm Dm C C"),
  melody: `C6:2 C6:2 D6:2 | G5:2 G5:2 G5:1 A5:1 | Bb5:2 Bb5:2 C6:2 | A5:4 A5:1 Bb5:1
    | C6:2 C6:2 F6:2 | E6:2 D6:2 C6:1 Bb5:1 | A5:2 Bb5:2 G5:2 | F5:4 A5:1 Bb5:1
    | C6:2 C6:2 D6:2 | G5:2 G5:2 G5:1 A5:1 | Bb5:2 Bb5:2 C6:2 | A5:4 A5:1 Bb5:1
    | C6:2 C6:2 F6:2 | E6:2 D6:2 C6:1 Bb5:1 | A5:2 Bb5:2 G5:2 | F5:6
    | F5:2 A5:2 D6:2 | C6:3 B5:1 A5:2 | D6:2 C6:2 Bb5:2 | A5:4 C6:2
    | Bb5:2 G5:2 D6:2 | F6:3 E6:1 D6:2 | E6:2 D6:2 E6:2 | C6:4 A5:1 Bb5:1`,
};
