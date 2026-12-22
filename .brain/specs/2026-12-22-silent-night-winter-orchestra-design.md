# Silent Night: a winter orchestra and real bells

The person's choices of 2026-12-22: a live orchestra from CC0 samples; recorded bells for the reward and
event sounds, code for snow and crunch with more body, the grump and boss voices kept. After hearing night 1 and the General old
against new, the person approved the direction for every night and effect, asked for more music variation, and let `smplr` go.
Everything else here is my call.

## Why

The artwork has depth, light and a look of its own for each night. The music does not: three pitched instruments for five nights,
nothing sustained, every melody note equally loud, no echo, and a hard cut when a boss wakes. Most rewards are one synthetic bell.

## Goals

- Each place is recognised by its band, not only by its tune, and a boss sounds bigger than his night.
- A loop does not tire: the lead changes hands every eight bars, every verse is arranged anew, and each night takes turns with
  a second carol, so it repeats after two to three minutes instead of one.
- The music still follows play, by the same rules as today (`night/tension.ts`, `mood` in `night/score.ts`).
- The effects' news stays clear above the music.

Not goals: a tempo that changes with play, words, new sound events. It fails if it turns into bombast: this is a
cosy seasonal game, so nights stay chamber-sized and only bosses get brass and timpani.

## Approaches

- Picked: live samples from a score. Reacts to play note by note; a new tune is plain data.
- Tracks rendered offline by code: richest mix, about 10 to 25 MB, coarser reactions, a render for each change.
- The 18 samples with a better mix: smallest, but still a music box.

## Bands

| Piece         | Lead, in turns         | Under it                           | Its own colour      |
| ------------- | ---------------------- | ---------------------------------- | ------------------- |
| Hut and title | harp, flute            | soft strings                       | hand chimes         |
| 1 Woods       | kantele, flute         | harp, strings, plucked bass        | horn far off        |
| 2 Village     | recorder, violins      | plucked strings, bassoon           | tambourine          |
| 3 Lake        | flute, clarinet        | harp, high strings                 | hand chimes         |
| Toy factory   | glockenspiel, clarinet | short bassoon, plucked strings     | woodblock, triangle |
| King's castle | organ, violins         | cellos, tubular bells              | low horn            |
| Every boss    | horn or violins        | short cellos, tuba, timpani, snare | his night's colour  |

The hut plays the woods' tunes with the smaller band. Second carols: O Christmas Tree, Hark! The Herald Angels Sing, The First
Noel, Jolly Old Saint Nicholas, and Shchedryk for the castle.

## How it works

- `night/bands.ts`: the bands as data, on the accompanying roles of `night/roles.ts`. `night/arrange.ts` turns a tune and a band
  into notes, tested in Vitest; `night/tunes.ts` names each piece's band, and `night/carols.ts` holds the second carols.
- `night/music.ts` schedules 0.3 s ahead on the audio clock; `night/stage.ts` seats the players and fades the layers;
  `night/samples.ts` loads and plays the samples, without a library.
- Changes land on the next bar, under two seconds away, with a timpani roll into a boss; the old piece rings out. A win or falling
  asleep still stops the music at once.
- Tension fades layers in and out instead of switching them.
- Music and effects share one hall echo, longer than today's clearing; a limiter sits last, before the mute.
- Reward sounds use recorded chimes, glockenspiel, tubular and sleigh bells, moved into the key of the piece playing. Each reward
  gets its own shape: level-up, delivery, ornament and evolution are told apart without looking.
- A night's and its boss's samples load together and the last place's are dropped; until they are in, the piece before plays on.

## Samples

From VSCO 2 CE and VCSL (both CC0), converted by a script kept in `paint/`'s manner, so each file can be made again. File names
give the sounding pitch, measured, since the libraries number octaves differently. Budget: 3 MB in all. The whole site's `dist/`
is 3.2 MB today, so this about doubles it. `CREDITS.md`, the credits screen and the decision of 2026-12-03 are updated.

## Done when

- Loudness stays near the old: measured alone (2026-12-22), the old night 1 was -29.2 LUFS and the General -30.6; the new nights
  are -28 to -33 and the marches -27.5 to -30, louder by 1 to 2 with danger. Peaks stay below -11 dBFS, with a limiter last.
- `perf.spec.ts` shows no added frame cost beyond its noise; dropped or doubled notes are zero over a verse change.
- The specs prove: the band changes with the night, a boss has his own, tension adds and releases a layer, a win stops the music,
  and every sample loads. Each is seen failing once.
- `bun run check` passes, and the person likes what they hear. I cannot judge that by ear. A real iPad is not measured.
