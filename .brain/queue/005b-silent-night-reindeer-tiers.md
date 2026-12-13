# Silent Night: a Reindeer tier gallops more often, at a flat 36 points

kind: feature
done when: a Vitest in `examples/silent-night/night/workshop.test.ts` counts the Reindeer's gallops in 60 s at tier 1 and tier 5 and reads the tuned waits; a test beside item 005's tier-1 bar test (same file) holds the Tunable bar below; `bun run check` passes
spec: none
resume: bdd7cad; none

Today `night/reindeer.ts` takes `36 * tier` from each grump in its path once every 6 s; 36 already calms the toughest Humbug (4 + 32), so tiers 2 to 5 add almost nothing outside nutcrackers and bosses. Change it so:

- Every gallop takes a flat 36 points (`POINTS`, the tier multiplier dropped). Tier 1 is unchanged, so item 005's tier-1 bar holds.
- The wait between gallops shrinks per tier: 6 s at tier 1, the tuned wait at tier 5, even steps between.
- A tier-up takes effect from the next launch; a gallop already running finishes unchanged. One reindeer at a time: the widest ring's gallop (567 px, 2.36 s at 480 px/s) ends before the shortest allowed wait.

Ruling of 2026-12-13, after the first build measured the tier-5 median bar out of reach (43.2 grump points a second at a 2.5 s wait against 117.5): the median bar is dropped for the Reindeer's tiers; the per-tier step is measured over 120 s instead of 30 s, since a 30 s window counts whole gallops and read tier 2 the same as tier 1. The kept branch already builds the design with a 3.4 s tier-5 wait and fixes 005's tier-1 bar test calling `pointsPerSecond` through `.map`; change the new bar test to this ruling, then tune.

Not in scope: the card text ("Gallops across, calms"), the reindeer's art, speed and size, the other gifts, Playwright coverage (its own backlog line), and the herd evolution (item 006, stuck; settled after this ships).
Tests: Vitest in `night/workshop.test.ts`: the gallop count at tiers 1 and 5, and the Tunable bar's step on the still crowd 005's tier-1 bar test uses, over 120 s; the skilled bot's night 1 sleep-rate bar and the night-1 full-Workshop sleep test in `night/balance.test.ts` must still pass.
Tunable: the wait between gallops at tier 5, 2.5 to 4 s. Bar: on the still crowd over 120 s each tier calms at least 10 % more grump points a second than the tier before; tier 1 stays inside 005's tier-1 bar; the skilled bot's sleep rate stays inside night 1's 20 % to 50 % bar; the night-1 full-Workshop sleep test (at most 6 of 20 asleep) passes. If no wait in the range meets every part, answer needs-approval; never widen the range or loosen a sleep test.
