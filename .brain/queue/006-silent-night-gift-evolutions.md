# Silent Night: gift evolutions

kind: feature
done when: a test raises the icicle and Quick hands to tier 5, reads the Blizzard card in the next offer, takes it and reads three icicles a throw; Vitest reads the pairing rule for all nine pairs; `bun run check` passes, its Tunable bar test included
spec: .brain/specs/2026-12-12-silent-night-quest-20-design.md
resume: 598d242; none

The spec's "Evolutions" section: nine pairs of a tier-5 gift and its tier-5 lever or passive, the evolution card always offered once both are met, the evolution taking the gift's slot.
Ruling of 2026-12-13 on the first build, which measured Snowball fight and Toy parade at 3.00x, Reindeer herd at 5.33x and Bauble garland at 1.00x: keep the one bar for all nine. Lower the calming of each snowball, toy and herd reindeer within the ranges below; give the garland's pops more calming as well as the crumb. Herd spacing stays 20 px. The other five evolutions and the evolution cards (gift icon, "Evolution", the pair) stay as built.
Tests: Vitest in `night/gifts.test.ts` for the pairing rule and the offer; Vitest beside each gift for its evolution's effect; the Tunable bar test in `workshop.test.ts` for all nine; a Playwright spec in `examples/silent-night/` for the Blizzard flow.
Tunable: each evolution calms 1.5x to 2.5x its tier-5 gift's grump points per second on a still crowd, with the skilled bot's sleep rate inside night 1's 20 % to 50 % bar. Points per snowball of Snowball fight and per toy of Toy parade: 50 % to 80 % of the gift's own. Points per reindeer of Reindeer herd: 30 % to 60 % of the Reindeer's. Bauble garland pop strength: 1.5x to 2.5x the tier-5 Baubles pop, tuned to the same bar.
