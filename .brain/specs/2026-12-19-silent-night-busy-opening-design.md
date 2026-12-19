# Silent Night quest 21: a busy opening and a dearer hut: design

Queue item 010. New scope: it replaces the stuck item of the same number, whose price work is reused.

## Problem Statement

The first two minutes of a night are nearly empty. About one grump is on screen, and for 82 % to 91 % of the time none is within 90 px of the Wichtel, so the player mostly waits. At the other end, one night's crumbs buy far too much in the hut.

## Solution

Every night starts busy: about 2.5x as many Humbugs from the first second, and small nutcracker rows from 1:00. Because more grumps also bring more crumbs and cards, grumps from 2:00 on are tougher, so the night as a whole stays as hard as it was. The hut's prices rise until buying everything takes 15 to 25 nights.

## User Stories

1. As a player, I want several grumps on screen within the first minute, so that the night starts at once.
2. As a player, I want someone near enough to calm most of the time, so that I am playing and not waiting.
3. As a player, I want the second minute busier than the first, so that the pace climbs.
4. As a player, I want small soldier rows from 1:00, so that I have something to dodge early.
5. As a new player, I want the night's first row to pass wide of me, so that I learn what a row is before one hits.
6. As a player, I want crumbs and my first cards early, so that the busy start rewards me.
7. As a player, I want the opening to be able to cost me a mug, so that it is not only busy but matters.
8. As a player, I do not want to lose a mug early on almost every night, so that the opening is not a wall.
9. As a player, I want the same busy opening on all five nights, so that no later night starts with a lull.
10. As a player, I want each night to keep its own character, so that the village, lake, factory and castle still play differently.
11. As a player, I want later grumps tough enough to match my extra cards, so that the end of a night stays tense.
12. As a player, I want the boss fight to last about as long as today, so that he is neither a pushover nor a slog.
13. As a player who prefers gifts to cookie upgrades, I want that choice to lose no more nights than an ordinary one, so that no card is a trap.
14. As a player, I want the hut's items to be something I save for, so that each buy is an event.
15. As a player, I want the price ratios kept, so that what was the cheap choice still is.
16. As a player with an existing save, I want to keep the crumbs and perks I have, so that the new prices only apply to what I buy next.
17. As a player on Frost, I want it to stay clearly harder than the plain night and still winnable, so that the star means something.
18. As a player on a slower machine, I want the busier opening to stay smooth, so that pace does not cost frames.

## Implementation Decisions

- The opening changes in the shared spawn table's first two minutes, for every night. Minute 2 gains rows on the existing march timer, so each night sends its own kind: carolers in the village, snowball grumps on the lake, wind-up squads in the factory, and the castle's mix.
- Toughness from 2:00 on is a factor held with each night's place, not one for the whole game: one shared factor either leaves nights 1 to 4 too easy or puts too many of night 5 asleep.
- The Humbug King's grump points may rise, since the extra cards shorten his fight.
- Crumb drops and the cards' joy cost stay as they are. Dearer cards were rejected: they would slow the rewards along with the difficulty.
- One factor scales every hut price, Banish's included, rounded to 5 crumbs. The kept branch of the stuck item holds prices at 3x with their bar.
- Frost's levers may move inside its own ranges, because it multiplies the night this item retunes.

Measured on 2026-12-19 with a throwaway probe, not the test suite: 1.0 s between Humbugs in minute 1 and 0.8 s in minute 2, a row of 5 every 10 s, and `factor` on grump points from 2:00 on.

| Night | Factor | Asleep   | Boss fight               | Early mug |
| ----- | ------ | -------- | ------------------------ | --------- |
| 1     | 1.4    | 7 of 30  | 32 s                     | 8 of 30   |
| 2     | 1.4    | 26 of 80 | 28 s                     | 33 of 80  |
| 3     | 1.4    | 26 of 80 | 22 s                     | 62 of 80  |
| 4     | 1.4    | 17 of 80 | 26 s                     | 31 of 80  |
| 5     | 1.2    | 33 of 80 | 40 s, under its 45 s bar | 49 of 80  |

Gift checks on nights 1 to 4 lost at most 14 of 40. On screen, this opening held 3.1 to 4.0 grumps in minute 1 and 5.8 to 7.1 in minute 2, with none within 90 px for 54 % to 63 % and 40 % to 51 % of the time.

## Testing Decisions

- A good test plays whole seeded nights and reads what happened: who fell asleep, how long the boss lasted, how many grumps were about. None pins a spawn gap or a factor, so the numbers stay free to tune.
- One seam, existing: the balance simulation, played headless by the skilled bot, one night per test so none nears the 5 s timeout.
- New bars, on every night. Busy: medians of at least 3 grumpy grumps on the 480x270 view in minute 1 and 5 in minute 2, with none within 90 px for at most 65 % and 55 % of the time. Danger: a mug lost before 2:00 on 25 % to 85 % of nights. Each is seen failing before the retune.
- Changed bar: nights with gifts taken first, with the whole Workshop, or with the newest elf's gift fall asleep on at most half, measured over 40 nights instead of at most 6 of 20.
- Price bar: everything in the hut costs 15 to 25 nights of the median crumbs kept.
- Every other bar stays: the still and dodging bots, the sleep bars, the boss fights, and Frost's 40 % to 80 %. The frame-budget test already covers 200 grumps at once.
- Prior art: the sleep and boss bars of each night, and the early-mug and price bars on the stuck item's branch.

## Out of Scope

- Crumb drops, the joy cost of cards, and the gifts' own strength.
- New grump kinds, art or sounds.
- The minutes after 2:00 beyond tougher grumps; they are already busy.
- Refunds or price changes for perks already bought.

## Further Notes

- Neighbouring settings move results by about 5 nights in 80, and night 1's sleep and early-mug results sit at the edge of their bars. Prefer a setting with room on both sides over one that just passes.
- The person's own play judges the pace after the ship; what still drags becomes a backlog line with their notes.
