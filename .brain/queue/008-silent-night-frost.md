# Silent Night: Frost difficulty

kind: feature
done when: a test turns Frost on for night 1 on the map, wins it, and reads the crumbs kept at 1.5x and the frost star on the sign after a reload; `balance.test.ts` passes Frost's bar of 40 % to 80 % asleep (32 to 64 of 80); `bun run check` passes
spec: .brain/specs/2026-12-12-silent-night-quest-20-design.md
source: backlog
resume: 93b851d; none

The spec's "Frost" section: a snowflake toggle per night sign, kept in the save (an old save reads it off); more grump points and bigger waves; crumbs kept count 1.5x in the hut only; a frost star on a night won on Frost. All of it is built and reviewed on the kept branch; only the sleep test was red, at 59 of 80.

Ruling (the person, 2026-12-19): widen the sleep bar to 40 % to 80 %. Frost itself stays as built: 1.3x grump points and 1.2x waves, each rounded up for every grump and row. Change the test's bar, and the sentence in the game's `CLAUDE.md` that calls 59 of 80 over the bar. The branch is behind `main`: `examples/silent-night/CLAUDE.md` conflicts, keep both sides' additions.

Not in scope: a Frost bar for nights 2 to 5, and any other Frost lever.
Tests: `home/stash.test.ts` for the save field and its fallback; `balance.test.ts` for Frost's bar; `examples/silent-night/map.spec.ts` for the toggle, the 1.5x crumbs and the star after a reload.
Tunable: none
