# Silent Night: a Reindeer tier gallops more often, at a flat 36 points

kind: feature
done when: a Vitest in `examples/silent-night/night/workshop.test.ts` counts the Reindeer's gallops in 60 s at tier 1 and tier 5 and reads the tuned waits; a test beside item 005's tier-1 bar test (same file) holds the Tunable bar below; `bun run check` passes
spec: none

Today `night/reindeer.ts` takes `36 * tier` from each grump in its path once every 6 s; 36 already calms the toughest Humbug (4 + 32), so tiers 2 to 5 add almost nothing outside nutcrackers and bosses. Change it so:

- Every gallop takes a flat 36 points (`POINTS`, the tier multiplier dropped). Tier 1 is unchanged, so item 005's tier-1 bar holds.
- The wait between gallops shrinks per tier: 6 s at tier 1, the tuned wait at tier 5, even steps between.
- A tier-up takes effect from the next launch; a gallop already running finishes unchanged. One reindeer at a time: the widest ring's gallop (567 px, 2.36 s at 480 px/s) ends before the shortest allowed wait.

This item ships before 006, whose Reindeer herd is tuned against this Reindeer. Not in scope: the card text ("Gallops across, calms"), the reindeer's art, speed and size, the other gifts, and Playwright coverage (its own backlog line).
Tests: Vitest in `night/workshop.test.ts`: the gallop count at tiers 1 and 5, and the Tunable bar on a still crowd as 005's tier-1 bar test measures it; the skilled bot's night 1 sleep-rate bar in `night/balance.test.ts` must still pass.
Tunable: the wait between gallops at tier 5, 2.5 to 4 s. Bar: on a still village crowd each tier calms at least 10 % more grump points a second than the tier before; tier 5 is within 25 % of the other gifts' median tier-5 grump points a second; the skilled bot's sleep rate stays inside night 1's 20 % to 50 % bar.
