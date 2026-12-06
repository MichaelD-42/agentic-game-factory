# Silent Night nights 2 to 4: design

Quests 16, 17 and 18 in `examples/silent-night/GAME.md`, built by the factory from queue items
004 (the night map), 005, 006 and 007 (one night each). Quest 19 (night 5, the Humbug King, the ending) is not in it. The person chose a boss per night (2026-12-06).

## Shared

- A night keeps night 1's loop: walk, gifts, crumbs, cards, four deliveries, then the night's
  boss; pacifying it wins. What changes per night is the ground, one new grump kind or hazard,
  the boss and the elf freed. Night 1 and its Grumpy General stay as they are.
- Each boss follows the General's shape (`night/general.ts`): one horde slot, so every gift aims
  at it; it wakes on the ring after the 4th delivery and loops move, telegraph (1 s, red blink,
  "!"), attack, then open (2 s, dizzy), and only the attack costs cocoa. Its art is a 28x44 px
  grid where every stance moves, its bar and the edge arrow work as the General's do, and it
  plays the General's march. Its grump points are tuned so the fight takes a median 20 to 40 s
  picking cards at random in the balance sim, as the General's 33 s does.
- Picking: the hut's door opens a night map, a row of five night signs. Won nights and the next
  one are open, later ones locked; the choice starts on the next unwon night, so Enter, Enter
  from the hut still starts the right night. A won night replays for crumbs and frees no elf.
  The save's `nights` (nights won, in order) stays the only progress, so a save needs no
  migration. A night not built yet stays locked whatever the save says. Item 004 builds the map
  with night 1 alone; each night's item opens its sign.
- Done when (item 004): a test reads the map after the door with night 1 chosen on a new save;
  a test replays won night 1, reads its crumbs kept and `nights` unchanged; a test reads every
  sign of a night not built yet locked.
- `night(seed, ring, perks, nights)` takes which night to play as well; the simulation stays
  pure TypeScript and the balance sim plays every night.
- Balance: `balance.test.ts` plays each new night with the elves freed before it and no perks,
  on the same seeds and rings as night 1. Each must pass night 1's bars: a still bot sleeps
  before 3:00, a dodging bot is awake at 5:00, a skilled bot sleeps on 20 % to 50 % of 40 or more
  seeds a ring. A new gift must hold its own against the cookie cards (the gifts-first bot).
- Elves follow the `free-an-elf` skill. Each elf's first line names where the next one is held.
- Art: each night's ground and props are drawn in code in the existing palette and pass
  `.brain/rubrics/art.md`; screenshots of each night are saved for the person to judge after the
  push.

## Night 2, the village (quest 16, item 005)

- Ground: snowy village lanes; huts stand in the field as trees do in night 1 and never block.
- Humbug carolers: a new grump kind that stops 60 px from the Wichtel in groups of three and
  sings; inside a 40 px song ring around a singer he walks at 60 % speed. Calmed by cookies like
  a Humbug, with the same toughness steps.
- Boss, the Choirmaster: a big caroler with a baton. Moves at 25 px/s to 90 px; attack: a fan
  of five notes at 120 px/s towards the Wichtel, each hit costs a mug, and three carolers join
  him.
- Elf Eetu, freed by winning night 2. Lines: "The King took Lumi to the frozen lake." / "Ring my
  bells, and grumps back off!" Gift: jingle bells, every 1.5 s a 40 px ring around the Wichtel
  pushes grumps back 12 px and takes 4 grump points a tier.
- Done when: a test wins night 2 and reads Eetu in the hut; a test reads the Wichtel slower
  inside a song ring; a test reads the Choirmaster wake after the 4th delivery and pass
  through telegraph, attack and open; the night map test reads night 2 open after one win and night 3 locked.

## Night 3, the frozen lake (quest 17, item 006)

- Ground: a frozen lake with snow banks; ice patches cover about a third of the field.
- On ice the Wichtel slides: his velocity eases towards the stick or keys over 0.8 s instead of
  at once, so he keeps going after a key is released.
- Snowball grumps: stop at 100 px and lob a snowball every 3 s, with a 0.5 s wind-up; a hit
  costs a mug like a bump.
- Boss, the Frost Grump: a big snowball grump. Moves along the lake's edge; attack: lobs three
  big snowballs at where the Wichtel stands, their landing shadows shown during the telegraph,
  then slides 120 px across the ice in a straight line; a snowball or the slide costs a mug.
- Elf Lumi, freed by winning night 3. Lines: "Tähti is locked in the toy factory." / "My icicles
  go straight through!" Gift: icicle, every 1.2 s an icicle flies the way he walks and passes
  through grumps, 8 grump points a tier.
- Done when: a test reads the slide on ice (speed above zero 0.3 s after the keys are released)
  and none off ice; a test reads the Frost Grump wake and pass through telegraph, attack and
  open; a test reads a snowball hit cost one mug; a test wins night 3 and reads Lumi
  in the hut.

## Night 4, the toy factory (quest 18, item 007)

- Ground: a factory floor; conveyor belts are strips that carry whatever stands on them, the
  Wichtel and grumps, at 40 px/s along the belt.
- Wind-up nutcracker squads: night 1's nutcracker rows that march 2 s, stop 1.5 s while their
  keys turn, and march again.
- Boss, the Clockwork Colonel: a big wind-up nutcracker with a toy cannon. Marches 20 px/s; attack:
  a cork from the cannon at 160 px/s at the Wichtel, then a wind-up squad marches out; open is
  when his key turns. A cork costs a mug.
- Elf Tähti, freed by winning night 4. Lines: "The King waits in his ice castle, with Santa." /
  "Wind-up soldiers, on our side now!" Gift: wind-up toy, every 3 s a toy soldier walks to the
  nearest grump and pops for 20 grump points a tier.
- Done when: a test reads a belt carry the Wichtel; a test reads a squad stand still while its
  keys turn; a test reads the Clockwork Colonel wake and pass through telegraph, attack and
  open; a test wins night 4 and reads Tähti in the hut.
