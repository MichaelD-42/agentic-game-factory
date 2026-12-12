# Silent Night night 5 and the ending: design

Quest 19 in `examples/silent-night/GAME.md`, built by the factory from queue items 003 (the
ending) and 004 (the castle night). The person settled every point below on 2026-12-12.

## Shared

- Night 5 keeps the shared loop of `2026-12-06-silent-night-nights-2-to-4-design.md`: walk, gifts,
  crumbs, cards, four deliveries, then the boss wakes on the last hut's ring; pacifying him wins.
- Night 5 frees Santa, not an elf: no gift joins the pool. Tähti's line already names the castle.
- The save stays `{ crumbs, perks, nights, met }`; winning night 5 saves `nights` 5. No migration.

## The ending (item 003)

- A scene of its own, built like the intro (`night/intro.ts`): five beats, each an animated sprite
  moment with one caption line, a key or a tap skipping to the next. Captions, in order:
  1. "The King's snow globe cracks. He smiles!" (the King's globe pops; he turns pink and smiling)
  2. "Santa steps out, laughing."
  3. "Aino, Eetu, Lumi and Tähti climb aboard." (the four elves hop into Santa's sleigh; it rises)
  4. "A present lands at the Wichtel's door." (the sleigh flies over his hut and drops it)
  5. "Christmas Eve in Lapland. Silent night." (the Wichtel at home, echoing the intro's first beat)
- After the last beat: the credits scene, then the hut.
- The hut shows "E: ending" once `nights` is 5 or more, beside "C: credits"; E or a tap on it plays
  the ending again.
- Art: Santa, the sleigh and the Humbug King (48x64 px, below, grumpy and smiling) are new code
  sprites in the palette and pass `.brain/rubrics/art.md`; item 003 draws the King, item 004
  reuses him. Screenshots of each beat saved.
- Done when: a test with a save of `nights` 5 presses E in the hut, reads the five captions in
  order and lands in the credits; a test reads no "E: ending" with `nights` 4.

## Night 5, the ice castle (item 004)

- Ground: an ice-castle floor with ice patches that slide as night 3's ice does (`night/ice.ts`),
  and ice pillars planted where trees stand, which keep off the ice as night 3's firs do. Pillars
  are drawn in code in the palette.
- Grumps: the waves mix every earlier kind (Humbugs, nutcracker rows, carolers, snowball grumps,
  wind-up squads), plus two variations in the King's colours, ice blue with a crown badge:
  - Ice Humbugs: Humbugs that slide on ice as the Wichtel does (velocity eases over 0.8 s), so
    they overshoot when he steps aside.
  - Guard squads: wind-up squads that, each time their keys stop turning, turn to march towards
    the Wichtel instead of on along their line.
- Boss, the Humbug King: the biggest grump in the game, a Humbug of 48x64 px (every other boss is
  28x44, the tallest fir 32x44), with heavy eyebrows, an ice-blue crown and the snow globe in one
  hand with a tiny Santa in it. Moves at 25 px/s. One horde slot like every boss; his bar and the
  edge arrow work as the General's, with `night/hut.ts`'s arrow offsets read from his size.
  - Three phases, a third of his grump bar each. Phase 1: the General's charge. Phase 2 adds the
    Frost Grump's three big snowballs with landing shadows. Phase 3 adds the Choirmaster's fan of
    five notes. Each attack keeps its boss's telegraph (1 s, red blink, "!") and open (2 s,
    dizzy); only attacks cost cocoa.
  - Between phases he stops about 2 s: a shout ("Grr... still grumpy!") and an animated beat, no
    attack.
  - Pacified, he turns pink and smiling like every grump, and the win goes straight to the ending
    (item 003) instead of the win card, the first time only: a replayed night 5 win shows the win
    card.
- The map opens night 5 (`BUILT` 5 in `home/nights.ts`); after winning it every sign is open.
- Balance: `balance.test.ts` plays night 5 with all four elves freed and no perks, on night 1's
  seeds and rings, and must pass night 1's bars (a still bot sleeps before 3:00, a dodging bot is
  awake at 5:00, a skilled bot sleeps on 20 % to 50 % of 40 or more seeds a ring).
- Done when: a test wins night 5 and reads the ending's first caption; a test reads the King wake
  after the 4th delivery and pass through all three phases, each phase's attack seen; a test reads
  an Ice Humbug still moving 0.3 s after the Wichtel steps aside on ice; a test reads a Guard
  squad's heading change towards the Wichtel after its keys stop; a test replays a won night 5
  and reads the win card, not the ending; the map test reads every sign open with `nights` 5.
