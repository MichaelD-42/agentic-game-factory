# Silent Night quest 21: a busy first two minutes and a dearer hut

kind: feature
done when: `bun run check` passes with these bars in `examples/silent-night/night/balance.test.ts`, the new ones each seen failing before the retune. Busy opening, on every night, medians over the skilled bot's nights: at least 3 grumpy grumps on the 480x270 view around the Wichtel on average through minute 1 and at least 5 through minute 2, and no grumpy grump within 90 px of him for at most 65 % of minute 1 and 55 % of minute 2. Early danger: on every night he loses at least one mug before 2:00 on 25 % to 85 % of nights. Hut: buying every item (perks, the Workshop's unlocks, Banish) takes 15 to 25 nights at the sim's median crumbs a night. Gift checks (gifts first, the whole Workshop, the newest elf's gift): asleep on at most half of 40 nights each. Every other existing bar passes unchanged, Frost's 40 % to 80 % included
spec: none
source: backlog

The person's play on 2026-12-04 found the first two minutes too easy and the hut too cheap; on 2026-12-19 they asked for a higher pace and more activity there, not only more difficulty. Today the opening holds about one grump on screen, with none within 90 px for 82 % to 91 % of the time. Replaces the stuck item 010 (branch `factory/010-silent-night-harder-start-dearer-hut` at 6c498b3); this is new scope, so start a fresh branch from `main`.

- Opening: Humbugs come about 2.5x as often, and small nutcracker rows march from 1:00. The night's first row still passes wide, as a warning. Crumb drops, and so the joy bar, stay as they are.
- The busier opening brings more cards, so whole nights get easier. Win that back with tougher grumps from 2:00 on, each night with its own factor.
- Hut: the kept branch's commit ada37e4 holds prices at 3x with their bar; reuse them, and scale Banish's 120 with the same factor.
- Frost multiplies night 1, so its levers may move inside its spec's ranges to keep its bar.

Measured on 2026-12-19 with a throwaway probe (gaps 1.0 s and 0.8 s; in minute 2 a row of 5 every 10 s; `factor` scales kind points plus `tough` from table row 2 on): at 1.4, nights 1 to 4 put 7 of 30, 26, 26 and 17 of 80 asleep, bosses 32, 28, 22 and 26 s, gift checks at most 14 of 40. Night 5 at 1.2: 33 of 80 asleep, but the King's fight 40 s against 45, so he needs more grump points; at 1.35 and above it breaks its sleep bar. Early mugs 8 of 30, then 33, 62, 31 and 49 of 80. Median crumbs about 250 to 320. Neighbouring settings move results by about 5 nights in 80. Night 1's early-mug and sleep results sit at the edge of their bars.

Not in scope: crumb drops, the cards' joy cost, the gifts' own strength, and new grump kinds. The person's own play judges after the ship.
Tests: `examples/silent-night/night/balance.test.ts` for every bar, one simulated night per test; `examples/silent-night/home/perks.test.ts` for the prices, wherever a test pins one.
Tunable: s between Humbugs, minute 1 0.8 to 1.3 and minute 2 0.6 to 1.0, and minute 2's rows, 4 to 6 soldiers every 8 to 12 s, against the busy-opening and early-danger bars; each night's factor on its grumps' points from 2:00 on, 1.0 to 1.5, against its sleep, boss and gift bars; the Humbug King's grump points, 420 to 520, against his 45 to 75 s fight; one factor on every hut price, 3x to 4x the prices before this item, ratios kept, rounded to 5 crumbs, against the 15 to 25 nights; Frost's points +30 % to +60 % and waves +20 % to +50 %, against its bar
