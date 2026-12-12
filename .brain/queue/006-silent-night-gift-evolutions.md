# Silent Night: gift evolutions

kind: feature
done when: a test raises the icicle and Quick hands to tier 5, reads the Blizzard card in the next offer, takes it and reads three icicles a throw; Vitest reads the pairing rule for all nine pairs; `bun run check` passes
spec: .brain/specs/2026-12-12-silent-night-quest-20-design.md

The spec's "Evolutions" section: nine pairs of a tier-5 gift and its tier-5 lever or passive, the evolution card always offered once both are met, the evolution taking the gift's slot.
Tests: Vitest in `night/gifts.test.ts` for the pairing rule and the offer; Vitest beside each gift for its evolution's effect; a Playwright spec in `examples/silent-night/` for the Blizzard flow.
Tunable: each evolution calms 1.5x to 2.5x its tier-5 gift's grump points per second on a still crowd, with the skilled bot's sleep rate inside night 1's 20 % to 50 % bar.
