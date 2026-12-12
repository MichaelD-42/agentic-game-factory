# Silent Night: three new gifts and three passives, unlocked in the hut

kind: feature
done when: the spec's "New skills" done-when tests pass in `bun run check`: a test buys Baubles in the Workshop, starts a night, takes the Baubles card and reads a bauble pop calm a grump; a test reads Warm scarf raise the walk speed; Vitest reads an unbought skill never offered
spec: .brain/specs/2026-12-12-silent-night-quest-20-design.md

The spec's "New skills" section: Baubles, Christmas star and Reindeer as gifts, Warm scarf, Lantern and Lucky sock as passives, each bought once in the hut's new Workshop shelf; the hut's Perks and Workshop shelves.
Tests: Vitest beside `night/gifts.ts` for the pool and each skill's rule (as `gifts.test.ts` does); `home/perks.test.ts` for the unlock save; a new `examples/silent-night/workshop.spec.ts` for the buy-to-pop flow, the shelves and the scarf; `balance.test.ts` for the gifts-first bar.
Tunable: prices 80 to 200 crumbs each, gifts dearer than passives, so all six take 4 to 8 delivering nights at the sim's median 94 crumbs; each new gift's tier 1 within ±25 % of the existing gifts' median tier-1 grump points per second on a still crowd, with the gifts-first bot keeping its bar.
