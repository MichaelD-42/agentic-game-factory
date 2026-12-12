# Silent Night: Frost difficulty

kind: feature
done when: a test turns Frost on for night 1 on the map, wins it, and reads the crumbs kept at 1.5x and the frost star on the sign after a reload; `balance.test.ts` passes Frost's bar; `bun run check` passes
spec: .brain/specs/2026-12-12-silent-night-quest-20-design.md

The spec's "Frost" section: a snowflake toggle per night sign, kept in the save (an old save reads it off); more grump points and bigger waves; crumbs kept count 1.5x in the hut only; a frost star on a night won on Frost.
Tests: `home/stash.test.ts` for the save field and its fallback; `balance.test.ts` for Frost's bar; `examples/silent-night/map.spec.ts` for the toggle, the 1.5x crumbs and the star after a reload.
Tunable: grump points +30 % to +60 %, waves +20 % to +50 %, so the skilled bot sleeps on 40 % to 70 % of 40 or more seeds a ring on Frost.
