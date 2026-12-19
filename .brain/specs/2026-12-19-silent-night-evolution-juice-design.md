# Silent Night, juice for the evolutions: design

Approved by the person on 2026-12-19. It answers the roast of the gift evolutions and the two
glitches of an evolution taken while its gift is in flight.

## Intent

An evolution takes at least 6 chosen cards, so it must read as the night's big payoff: the player can plan
for it, sees what it does before taking it, feels the moment, and sees the difference afterwards.

No grump points, reach or timing of any gift change, so the 1.5x to 2.5x bar stays as measured. Plain
gifts keep their look.

## Cards

- A card is 144 px high (was 120); the row, its hint and the Banish button fit the 270 px view.
- An evolution's card has a plum background and says what it does, then its pair ("Icicle 5 + Quick hands").
- A gift's card says "Evolves with <partner>" until the partner is taken, then "Evolves at Lv 5". A
  partner's card says "Evolves <gift>" while it is untaken and a gift it pairs with is carried; with two such
  gifts, the one at the higher tier.
- No hint names a partner, or an evolution, that is not in the night's pool (unbought, not freed or banished).

## The moment

- Taking one plays its own sound, `evolve`, longer than `take`; bursts 90 sparks (a card: 30); shakes the
  view briefly through `juice.shake`, so the shake switch rules it.

## In the night

- Northern lights: a curtain of 60 light strips, green and pink, along the aura's edge, and no hit flash but a
  boss's. Half again as many glints, as first approved, still looked thin in the screenshot (2026-12-19).
- Bauble garland: baubles in red, green and ice blue, never yellow, which is loot.
- Toy parade: each pop shows a pink ring above the crowd; white got lost in its flakes, red on the stormy grumps.
- Sleigh bells: no hit flash but a boss's. Reindeer herd: only grumps on the lead's line, and a boss, flash.
- Candy whirl: both canes leave a trail.
- Northern star: glows closer together, bright to the tip.

## Glitches

- Snowballs burst by what flew, not by the current tier.
- A cane in flight finishes its flight before the Candy whirl starts, at most 1.2 s later.

## Approaches

- Hints on both cards (picked): an evolution needs 6 of the 13 to 17 cards a night, so players must plan
  early. Lost: the partner's card alone, which keeps a secret but never tells a player not dealt it.
- Pair and effect in words on a taller card (picked). Lost: the pair as two icons on the old card, which
  an untaught player cannot read.

## Checks

Tests for the card text, the hint rule, the sound, the flashes, the trail and both glitches; a screenshot of
each effect; `perf.spec.ts` inside its budget.
