# Silent Night quest 21: a harder first two minutes and a dearer hut

kind: feature
done when: `bun run test` passes with two new bars in `examples/silent-night/night/balance.test.ts`, each seen failing before the retune: on every night, the skilled bot loses at least one mug before 2:00 on 30 % to 60 % of its nights; buying every hut item (perks, the Workshop's unlocks, Banish) takes 15 to 25 delivering nights at the sim's median crumbs a night; and every existing bar still passes
spec: none

The person's play on 2026-12-04: the first two minutes are a bit too easy, and one night's crumbs buy far too much in the hut. Harden the early waves and raise the hut's prices; crumb drops stay as they are, since they also fill the joy bar. The price bar replaces item 005's "all six unlocks in 4 to 8 nights"; the ratios between prices carry over. The person's own play judges after the ship: a night that is not a challenge becomes a new backlog line with their notes.
Tests: `examples/silent-night/night/balance.test.ts` for both new bars and every existing one; `examples/silent-night/home/perks.test.ts` for the prices, wherever a test pins one.
Tunable: the first two minutes' spawn rate and grump points, from today's values up to 2x them, against the 30 % to 60 % early-mug bar; every hut price scaled by one factor from 1.5x to 4x today's, ratios kept, rounded to 5 crumbs, against the 15 to 25 nights bar.
