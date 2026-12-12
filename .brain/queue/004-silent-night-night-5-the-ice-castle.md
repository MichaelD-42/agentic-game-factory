# Silent Night night 5: the ice castle and the Humbug King

kind: feature
done when: the spec's night 5 done-when tests pass in `bun run check`, among them a test that wins night 5 and reads the ending's first caption, and `balance.test.ts` passes for night 5
spec: .brain/specs/2026-12-12-silent-night-night-5-design.md

The spec's "Night 5, the ice castle" section: the castle floor with ice patches and ice pillars, the earlier kinds mixed with Ice Humbugs and Guard squads, and the Humbug King's three-phase fight, whose first win plays item 003's ending. Opens night 5 on the map (`BUILT` 5).
Tests: Vitest beside the night code for the King's phases, the Ice Humbug slide and the Guard squad turn (as `colonel.test.ts`, `ice.test.ts` and `horde.test.ts` do); `balance.test.ts` for night 5; a new `examples/silent-night/castle.spec.ts` for winning night 5 into the ending, replaying it into the win card, and the King's wake; the map spec for every sign open at `nights` 5.
Tunable: the King's grump points, so the fight takes a median 45 to 75 s picking cards at random in the balance sim with each phase at least 10 s; the shares of Ice Humbugs and Guard squads in night 5's waves, 10 % to 40 % of spawns each, against night 1's balance bars in the spec.
