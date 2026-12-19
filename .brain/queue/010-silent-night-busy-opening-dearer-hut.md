# Silent Night quest 21: a busy first two minutes and a dearer hut

kind: feature
done when: `bun run check` passes with these bars in `examples/silent-night/night/balance.test.ts`, the new ones each seen failing before the retune. Busy opening, on every night, medians over the skilled bot's nights: at least 3 grumpy grumps on the 480x270 view around the Wichtel on average through minute 1 and at least 5 through minute 2, and no grumpy grump within 90 px of him for at most 65 % of minute 1 and 55 % of minute 2. Early danger: on every night he loses at least one mug before 2:00 on 25 % to 85 % of nights. Hut: buying every item (perks, the Workshop's unlocks, Banish) takes 15 to 25 nights at the sim's median crumbs a night. Gift checks (gifts first, the whole Workshop, the newest elf's gift): asleep on at most half of 40 nights each. Every other existing bar passes unchanged, Frost's 40 % to 80 % included
spec: .brain/specs/2026-12-19-silent-night-busy-opening-design.md
source: backlog

The spec holds the why, the decisions and the measurements. This is new scope, so start a fresh branch from `main`; it replaces the stuck item 010, whose branch `factory/010-silent-night-harder-start-dearer-hut` holds the 3x prices and their bar in commit ada37e4 for reuse.

Not in scope: crumb drops, the cards' joy cost, the gifts' own strength, and new grump kinds. The person's own play judges after the ship.
Tests: `examples/silent-night/night/balance.test.ts` for every bar, one simulated night per test; `examples/silent-night/home/perks.test.ts` for the prices, wherever a test pins one.
Tunable: s between Humbugs, minute 1 0.8 to 1.3 and minute 2 0.6 to 1.0, and minute 2's rows, 4 to 6 soldiers every 8 to 12 s, against the busy-opening and early-danger bars; each night's factor on its grumps' points from 2:00 on, 1.0 to 1.5, against its sleep, boss and gift bars; the Humbug King's grump points, 420 to 520, against his 45 to 75 s fight; one factor on every hut price, 3x to 4x the prices before this item, ratios kept, rounded to 5 crumbs, against the 15 to 25 nights; Frost's points +30 % to +60 % and waves +20 % to +50 %, against its bar
