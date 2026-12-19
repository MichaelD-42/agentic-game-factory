# Silent Night quest 20: more skills, evolutions, Banish and Frost: design

Quest 20 in `examples/silent-night/GAME.md`, plus more skills in the pool, built by the factory
from queue items 005 (new skills), 006 (evolutions), 007 (Banish) and 008 (Frost), after night 5
(items 003, 004) and before quest 21's balance pass, which tunes the game as it finally is. The
person settled every point below on 2026-12-12.

## New skills (item 005)

- Three new gifts, each with 5 tiers and a slot like the six there are (`night/gifts.ts`):
  - Baubles: every 2 s the Wichtel drops a glass bauble behind him; it pops when a grump comes
    near and calms the grumps around it.
  - Christmas star: a beam from above that sweeps slowly round him, calming what it crosses.
  - Reindeer: every 6 s a reindeer gallops across the whole view in a line, calming everything
    in its path.
- Three passives, each with 5 tiers and no slot, in the pool beside the cookie levers:
  - Warm scarf: +8 % walk speed a tier.
  - Lantern: every gift reaches +10 % farther a tier (its range or its radius).
  - Lucky sock: a 10 % chance a tier that a calmed grump drops a second crumb.
- None is in the pool until bought in the hut: one price each, then "In the pool" for good.
- The hut gets two shelves: "Perks" (cocoa, magnet, boots, 4th card, and item 007's Banish) and
  "Workshop" (the six unlocks). Up and Down, or a tap on a shelf's name, switch shelves; left and
  right pick, Enter buys, as today. An unlock card shows the icon, the name, "New gift" or
  "Passive", and its price. Every card of a shelf shows whole on the narrowest view the hut
  supports today; a shelf that does not fit in one row takes two.
- Art: every icon and effect is a code sprite in the palette and passes `.brain/rubrics/art.md`.
- Tunable: prices 80 to 200 crumbs each, gifts dearer than passives, so buying all six takes 4 to
  8 delivering nights at the sim's median 94 crumbs; each new gift's tier 1 within ±25 % of the
  existing gifts' median tier-1 grump points per second on a still crowd; the gifts-first bot
  keeps its bar.
- Done when: a test buys Baubles in the Workshop, starts a night, reads the Baubles card offered,
  takes it and reads a bauble pop calm a grump; a test reads Warm scarf raise the walk speed;
  Vitest reads an unbought skill never offered.

## Evolutions (item 006)

- A gift at tier 5 evolves when its paired lever or passive is at tier 5 too. From then on every
  offer holds its evolution card, which shows the pair ("Icicle 5 + Quick hands 5"). Taken, the
  evolution replaces the gift in its slot.
- The nine pairs; More cookies makes more of a thing, Quick hands faster, Big cookies stronger:
  - Snowball hug + More cookies: Snowball fight, three snowballs a lob.
  - Wind-up toy + More cookies: Toy parade, three toys at once.
  - Icicle + Quick hands: Blizzard, a fan of three icicles.
  - Candy cane + Quick hands: Candy whirl, canes circling him all the time.
  - Glitter aura + Big cookies: Northern lights, 1.5x radius and calming faster.
  - Jingle bells + Big cookies: Sleigh bells, a 1.5x ring that pushes 24 px.
  - Reindeer + Warm scarf: Reindeer herd, three abreast.
  - Christmas star + Lantern: Northern star, two longer beams.
  - Baubles + Lucky sock: Bauble garland, each pop drops a crumb.
- Tunable: each evolution calms 1.5x to 2.5x its tier-5 gift's grump points per second on a still
  crowd, with the skilled bot's sleep rate inside night 1's 20 % to 50 % bar.
  Settled 2026-12-13 after the first build measured four outside it: each snowball of Snowball
  fight and each toy of Toy parade calms 50 % to 80 % of its gift's points; each reindeer of the
  herd calms 30 % to 60 % of the Reindeer's; the garland's pops calm harder as well as dropping a
  crumb, their strength tuned to the same bar.
- Done when: a test raises the icicle and Quick hands to tier 5, reads the Blizzard card in the
  next offer, takes it and reads three icicles a throw; Vitest reads the pairing rule for all
  nine.

## Banish (item 007)

- 2 Banishes a night: a small button under the level-up cards, or B. A Banish takes the chosen
  card's upgrade out of the pool for the rest of the night and deals a fresh card in its place;
  the count shows in the cards' corner. A Banish perk on the Perks shelf, one tier at 120 crumbs,
  makes it 3.
- Done when: a test banishes a card and reads a new card in its place, that upgrade never offered
  again that night, and the count fall from 2 to 1; a test buys the perk and reads 3.

## Frost (item 008)

- An opt-in snowflake toggle on each night's sign on the map, kept in the save (a new field read
  in `try`/`catch` like the rest; an old save reads Frost off). On Frost, grumps have more grump
  points and waves are bigger; every crumb kept counts 1.5x in the hut, not in the joy bar. A
  night won on Frost shows a frost star on its sign.
- Tunable: grump points +30 % to +60 %, waves +20 % to +50 %, so the skilled bot sleeps on 40 % to
  80 % of 40 or more seeds a ring on Frost (70 % until 2026-12-19; the person's ruling).
- Done when: a test turns Frost on for night 1 on the map, wins it, and reads the crumbs kept at
  1.5x and the frost star on the sign after a reload; `balance.test.ts` passes Frost's bar.
