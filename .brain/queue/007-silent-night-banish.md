# Silent Night: Banish

kind: feature
done when: a test banishes a card and reads a new card in its place, that upgrade never offered again that night, and the count fall from 2 to 1; a test buys the Banish perk and reads 3; `bun run check` passes
spec: .brain/specs/2026-12-12-silent-night-quest-20-design.md

The spec's "Banish" section: 2 Banishes a night under the level-up cards (or B), each removing an upgrade from that night's pool and dealing a fresh card; a one-tier Banish perk at 120 crumbs on the Perks shelf makes it 3.
Tests: Vitest in `night/gifts.test.ts` for the pool rule; `home/perks.test.ts` for the perk; `examples/silent-night/cards.spec.ts` for the banish flow and the count.
Tunable: none
